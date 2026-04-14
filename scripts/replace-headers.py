#!/usr/bin/env python3
"""
Bulk-replace inline announcement-bar + <header>...</header> blocks with
<SiteHeader ... /> in all public-facing pages.

Each page has a slightly different header, so we use line-range deletion
rather than text matching.
"""

import re
import sys

PAGES_DIR = "/home/ubuntu/visionst48/client/src/pages"

# (filename, announcement_line, header_end_line, has_cart, cart_state_var)
# announcement_line = None means no announcement bar before the header
TARGETS = [
    ("FAQ.tsx",                    129, 161, True,  "setIsCartOpen"),
    ("DesignGallery.tsx",          234, 272, True,  "setIsCartOpen"),
    ("Portfolio.tsx",              255, 288, True,  "setIsCartOpen"),
    ("Blog.tsx",                   None, 41, False, None),
    ("CommunityHub.tsx",           111, 187, True,  "setIsCartOpen"),
    ("CommunityResources.tsx",     70,  141, True,  "setIsCartOpen"),
    ("CommunityMutualAid.tsx",     108, 179, True,  "setIsCartOpen"),
    ("TouchGrass.tsx",             89,  160, True,  "setIsCartOpen"),
    ("CommunityCreativeCouncil.tsx", 161, 232, True, "setIsCartOpen"),
    ("NotFound.tsx",               35,  70,  False, None),
    ("OrderConfirmation.tsx",      None, 20, False, None),
    ("Checkout.tsx",               None, 109, True,  "setIsCartOpen"),
]

def process_file(filename, ann_line, header_end, has_cart, cart_var):
    path = f"{PAGES_DIR}/{filename}"
    with open(path, "r") as f:
        lines = f.readlines()

    # Determine start line (1-indexed)
    start = (ann_line if ann_line else header_end) - 1  # convert to 0-indexed

    # Find actual header end (</header> line)
    end = header_end - 1  # 0-indexed, inclusive

    # Build replacement
    if has_cart and cart_var:
        replacement = f"      <SiteHeader onCartOpen={{() => {cart_var}(true)}} />\n"
    else:
        replacement = "      <SiteHeader />\n"

    # Remove lines from start to end (inclusive) and insert replacement
    new_lines = lines[:start] + [replacement] + lines[end + 1:]

    # Now fix imports: remove Menu, Search, ShoppingBag from lucide imports
    # and add SiteHeader import if not present
    result = "".join(new_lines)

    # Remove Menu, Search, ShoppingBag from lucide-react imports
    def clean_lucide(m):
        icons = m.group(1)
        cleaned = re.sub(r',?\s*\b(Menu|Search|ShoppingBag)\b', '', icons)
        cleaned = re.sub(r'^\s*,\s*', '', cleaned)  # leading comma
        cleaned = re.sub(r',\s*,', ',', cleaned)    # double comma
        cleaned = cleaned.strip().strip(',').strip()
        if not cleaned:
            return ""
        return f'import {{ {cleaned} }} from "lucide-react";'
    result = re.sub(r'import \{([^}]+)\} from "lucide-react";', clean_lucide, result)
    # Remove empty lucide import lines
    result = re.sub(r'\nimport \{\s*\} from "lucide-react";\n', '\n', result)

    # Add SiteHeader import if not already present
    if 'SiteHeader' not in result:
        result = result.replace(
            'import { useAuth }',
            'import SiteHeader from "@/components/SiteHeader";\nimport { useAuth }'
        )
        if 'SiteHeader' not in result:
            # fallback: add after first import line
            result = re.sub(
                r'(^import .+;\n)',
                r'\1import SiteHeader from "@/components/SiteHeader";\n',
                result,
                count=1,
                flags=re.MULTILINE
            )

    # Remove unused isMobileMenuOpen state if present (only if no other menu usage)
    if 'isMobileMenuOpen' in result and '<SiteHeader' in result:
        # Check if isMobileMenuOpen is still used outside of header
        remaining = result.replace('<SiteHeader', '')
        if 'isMobileMenuOpen' not in remaining:
            result = re.sub(r'\s*const \[isMobileMenuOpen, setIsMobileMenuOpen\] = useState\(false\);\n', '\n', result)

    with open(path, "w") as f:
        f.write(result)

    print(f"✓ {filename}")

for args in TARGETS:
    try:
        process_file(*args)
    except Exception as e:
        print(f"✗ {args[0]}: {e}", file=sys.stderr)

print("\nDone.")
