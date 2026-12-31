#!/bin/bash
# Reviews uncommitted changes with CodeRabbit before a commit, at most once an
# hour. Advisory only: it never blocks the commit.

MIN_INTERVAL=3600   # seconds between reviews
REVIEW_TIMEOUT=300  # seconds before giving up on a review

if ! command -v coderabbit >/dev/null 2>&1; then
    echo "CodeRabbit CLI not found. Skipping review."
    exit 0
fi

# Kept in the shared git directory so it is never committed and the limit
# covers every worktree.
STAMP="$(cd "$(git rev-parse --git-common-dir)" && pwd)/coderabbit-last-run"
NOW=$(date +%s)
LAST=$(cat "$STAMP" 2>/dev/null)
[[ "$LAST" =~ ^[0-9]+$ ]] || LAST=0
if (( NOW - LAST < MIN_INTERVAL )); then
    echo "CodeRabbit review skipped (next one in $(( (MIN_INTERVAL - NOW + LAST + 59) / 60 )) min)."
    exit 0
fi

cd "$(git rev-parse --show-toplevel)" || exit 0
OUTPUT=$(mktemp)
trap 'rm -f "$OUTPUT"' EXIT

# Stock macOS has no timeout command. Runs a command in its own process group and
# stops the whole group at the limit, since a leftover child would hold up the commit.
run_limited() {
    perl -e '
        my $limit = shift;
        my $pid = fork() // die "fork failed";
        if (!$pid) { setpgrp; exec @ARGV or exit 127 }
        $SIG{ALRM} = $SIG{INT} = $SIG{TERM} = sub { kill "TERM", -$pid; exit 124 };
        alarm $limit;
        waitpid $pid, 0;
        exit($? & 127 ? 1 : $? >> 8);
    ' "$@"
}

echo "Running CodeRabbit review (up to $((REVIEW_TIMEOUT / 60)) min)..."
# Git sets GIT_* variables for hooks, which would misdirect the CLI's own git calls.
run_limited "$REVIEW_TIMEOUT" \
    env -u GIT_DIR -u GIT_INDEX_FILE -u GIT_WORK_TREE -u GIT_PREFIX coderabbit review --uncommitted \
    </dev/null 2>&1 | tee "$OUTPUT"
STATUS=${PIPESTATUS[0]}

# The CLI can exit 0 after failing, so require its completion message too.
if [ "$STATUS" -eq 0 ] && grep -q "Review completed" "$OUTPUT"; then
    echo "$NOW" > "$STAMP"
    echo "CodeRabbit review finished."
else
    echo "WARNING: CodeRabbit did not review this commit (exit code $STATUS). Committing anyway."
    echo "If this keeps happening, try 'coderabbit update' and 'coderabbit auth login'."
fi
exit 0
