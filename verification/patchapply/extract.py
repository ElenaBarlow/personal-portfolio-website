#!/usr/bin/env python3
"""Extract the embedded git patch from the original user message and write the patch file."""
import re

content = open('verification/patchapply/original-message.txt', encoding='utf-8').read()

# The patch starts at the first 'diff --git' and the message contains it inline.
# Find where the patch portion begins.
start = content.find('diff --git')
patch = content[start:]

# The patch may be embedded with surrounding prose; find the end - last meaningful patch line.
# Save raw patch for inspection.
open('verification/patchapply/full.patch', 'w', encoding='utf-8', newline='') .write(patch)
print('patch len:', len(patch))
print('files in patch:')
for m in re.finditer(r'diff --git a/(\S+) b/(\S+)', patch):
    print(' ', m.group(1), '->', m.group(2))
