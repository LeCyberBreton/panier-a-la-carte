"""Recognise the images of the README, the only binary files accepted.

An image is accepted for its folder, its format and its content: a WebP file
that holds nothing but the picture (CONF-023).
"""

import re

IMAGE_PATH = re.compile(r"documentation/images/[a-z0-9-]+\.webp")
# The picture, its transparency, and the header that announces them. Any other
# block, such as EXIF or XMP, can carry a place, a device or a name.
PICTURE_BLOCKS = {b"VP8 ", b"VP8L", b"VP8X", b"ALPH"}
FILE_HEADER = 12
BLOCK_HEADER = 8


def block_names(content):
    """Return the names of the blocks of a WebP file, or None if invalid."""
    size = int.from_bytes(content[4:8], "little")
    if content[:4] != b"RIFF" or content[8:FILE_HEADER] != b"WEBP":
        return None
    if size + BLOCK_HEADER != len(content):
        return None
    names = []
    position = FILE_HEADER
    while position < len(content):
        header = content[position : position + BLOCK_HEADER]
        length = int.from_bytes(header[4:], "little")
        names.append(header[:4])
        # Blocks are padded to an even length.
        position += BLOCK_HEADER + length + length % 2
    return names if position == len(content) else None


def is_readme_image(path, content):
    """Tell whether a file is a README image that holds only a picture."""
    if not IMAGE_PATH.fullmatch(path):
        return False
    names = block_names(content)
    return bool(names) and set(names) <= PICTURE_BLOCKS
