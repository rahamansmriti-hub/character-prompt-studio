import json
from pathlib import Path

DATA_FILE = Path("characters.json")


class Character:
    def __init__(
        self,
        name,
        height,
        personality,
        occupation,
        hair,
        eyes,
        appearance,
        outfits,
        expressions,
        poses,
        backgrounds=None,
        char_id=None,
        category="character",
        badge=None,
        graveyard=False,
        portrait="",
    ):
        self.id = char_id or name.strip().lower().replace(" ", "-")
        self.name = name
        self.height = height
        self.personality = personality
        self.occupation = occupation
        self.hair = hair
        self.eyes = eyes
        self.appearance = appearance
        self.outfits = list(outfits or [])
        self.expressions = list(expressions or [])
        self.poses = list(poses or [])
        self.backgrounds = list(backgrounds or [])
        self.category = category if category in ("character", "npc") else "character"
        self.badge = (badge or ("NPC" if self.category == "npc" else initials(name))).upper()
        self.graveyard = bool(graveyard)
        self.portrait = portrait

    def display_profile(self):
        status = "Graveyard" if self.graveyard else self.category.upper()
        print("\n===== CHARACTER PROFILE =====")
        print(f"Name: {self.name} [{self.badge} | {status}]")
        print("Height:", self.height)
        print("Personality:", self.personality)
        print("Occupation:", self.occupation)

        print("\n===== APPEARANCE DETAILS =====")
        print("Hair:", self.hair)
        print("Eyes:", self.eyes)
        print("Appearance:", self.appearance)
        if self.portrait:
            print("Portrait:", self.portrait)

        for label, items in (
            ("OUTFIT COLLECTION", self.outfits),
            ("EXPRESSIONS", self.expressions),
            ("POSES", self.poses),
            ("BACKGROUND IDEAS", self.backgrounds),
        ):
            print(f"\n===== {label} =====")
            if not items:
                print("- (none)")
            for item in items:
                print("-", item)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "height": self.height,
            "personality": self.personality,
            "occupation": self.occupation,
            "category": self.category,
            "badge": self.badge,
            "graveyard": self.graveyard,
            "hair": self.hair,
            "eyes": self.eyes,
            "appearance": self.appearance,
            "outfits": self.outfits,
            "expressions": self.expressions,
            "poses": self.poses,
            "backgrounds": self.backgrounds,
            "portrait": self.portrait,
            "image_url": self.portrait,
        }

    @classmethod
    def from_dict(cls, data):
        outfits = data.get("outfits")
        if outfits is None:
            single = data.get("outfit")
            outfits = [single] if single else []
        return cls(
            name=data["name"],
            height=data.get("height", ""),
            personality=data.get("personality", ""),
            occupation=data.get("occupation", ""),
            hair=data.get("hair", "Not specified"),
            eyes=data.get("eyes", "Not specified"),
            appearance=data.get("appearance", "Not specified"),
            outfits=outfits,
            expressions=data.get("expressions", []),
            poses=data.get("poses", []),
            backgrounds=data.get("backgrounds", []),
            char_id=data.get("id"),
            category=data.get("category", "character"),
            badge=data.get("badge"),
            graveyard=data.get("graveyard", False),
            portrait=data.get("portrait") or data.get("image_url") or "",
        )


def initials(name: str) -> str:
    parts = [p[0] for p in name.strip().split() if p]
    return "".join(parts[:2]).upper() or "?"


def parse_csv(raw: str) -> list[str]:
    return [item.strip() for item in raw.split(",") if item.strip()]


DEFAULT_CHARACTERS = [
    Character(
        "Ren", "6 feet", "Quiet, responsible and observant",
        "Personal Assistant", "Black hair", "Brown eyes",
        "Slim and well-kept", ["Assistant uniform"], ["Calm"], ["Standing"],
        backgrounds=["A quiet, sunlit office"], char_id="ren",
        category="character", badge="RN", portrait="assets/ren.svg",
    ),
    Character(
        "Hana", "5 feet", "Confident, curious and independent",
        "Business Owner", "Brown hair", "Green eyes",
        "Stylish and polished", ["Business suit"], ["Confident"], ["Leaning forward"],
        backgrounds=["A modern city office"], char_id="hana",
        category="npc", badge="NPC", portrait="assets/hana.svg",
    ),
]

characters: list[Character] = []


def find_character(name: str):
    target = name.strip().lower()
    return next((c for c in characters if c.name.lower() == target), None)


def pick_option(label: str, options: list[str], fallback: str) -> str:
    if not options:
        print(f"No {label} saved; using '{fallback}'.")
        return fallback
    print(f"\nAvailable {label.title()}:")
    for idx, item in enumerate(options, 1):
        print(f"{idx}. {item}")
    raw = input(f"Choose {label} number (Enter for 1): ").strip()
    if not raw:
        return options[0]
    try:
        idx = int(raw) - 1
        if 0 <= idx < len(options):
            return options[idx]
    except ValueError:
        pass
    print("Invalid selection; using first option.")
    return options[0]


def save_characters(path: Path = DATA_FILE):
    payload = [c.to_dict() for c in characters]
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"Saved {len(characters)} character(s) to {path}.")


def load_characters(path: Path = DATA_FILE):
    global characters
    if not path.exists():
        characters = [Character.from_dict(c.to_dict()) for c in DEFAULT_CHARACTERS]
        print("No saved characters found. Loaded defaults.")
        return
    try:
        raw = json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(raw, list):
            raise ValueError("JSON root must be a list")
        characters = [Character.from_dict(item) for item in raw]
        print(f"Loaded {len(characters)} character(s) from {path}.")
    except (json.JSONDecodeError, ValueError, KeyError) as exc:
        characters = [Character.from_dict(c.to_dict()) for c in DEFAULT_CHARACTERS]
        print(f"Could not read {path} ({exc}). Loaded defaults.")


def display_all_characters():
    if not characters:
        print("No characters available.")
        return
    for character in characters:
        character.display_profile()


def search_character():
    char = find_character(input("Enter character name to search: "))
    if char:
        char.display_profile()
    else:
        print("Character not found!")


def edit_character():
    char = find_character(input("Enter character name to edit: "))
    if not char:
        print("Character not found!")
        return
    char.display_profile()
    height = input(f"Height [{char.height}]: ").strip()
    personality = input(f"Personality [{char.personality}]: ").strip()
    occupation = input(f"Occupation [{char.occupation}]: ").strip()
    category = input(f"Category character/npc [{char.category}]: ").strip().lower()
    badge = input(f"Badge [{char.badge}]: ").strip().upper()
    graveyard = input(f"Graveyard y/n [{'y' if char.graveyard else 'n'}]: ").strip().lower()

    if height:
        char.height = height
    if personality:
        char.personality = personality
    if occupation:
        char.occupation = occupation
    if category in ("character", "npc"):
        char.category = category
    if badge:
        char.badge = badge
    if graveyard in ("y", "n"):
        char.graveyard = graveyard == "y"
    print("Character updated successfully!")


def append_trait(attr: str, label: str):
    char = find_character(input("Enter character name: "))
    if not char:
        print("Character not found!")
        return
    value = input(f"Enter new {label}: ").strip()
    if not value:
        print(f"Empty {label} ignored.")
        return
    getattr(char, attr).append(value)
    print(f"{label.title()} added successfully!")


def generate_prompt():
    char = find_character(input("Enter character name: "))
    if not char:
        print("Character not found!")
        return
    outfit = pick_option("outfit", char.outfits, "casual attire")
    expression = pick_option("expression", char.expressions, "neutral")
    pose = pick_option("pose", char.poses, "standing")
    background = pick_option("background", char.backgrounds, "clean studio backdrop")
    extra = input("Extra style/lighting notes (optional): ").strip()

    parts = [
        f"Character portrait of {char.name}",
        f"({char.occupation})" if char.occupation else "",
        f"height {char.height}" if char.height else "",
        char.hair.lower() if char.hair else "",
        char.eyes.lower() if char.eyes else "",
        char.appearance.lower() if char.appearance else "",
        f"wearing {outfit}",
        f"{expression.lower()} expression",
        f"{pose.lower()} pose",
        f"set in {background}",
        extra,
    ]
    prompt = ", ".join(p for p in parts if p) + "."
    print("\n===== GENERATED AI PROMPT =====")
    print(prompt)


def delete_character():
    char = find_character(input("Enter character name to delete: "))
    if not char:
        print("Character not found!")
        return
    characters.remove(char)
    print("Character deleted successfully!")


def main():
    load_characters()
    while True:
        print("\n===== CHARACTER STUDIO =====")
        print("1. Create Character")
        print("2. Display All Characters")
        print("3. Search Character")
        print("4. Edit Character")
        print("5. Delete Character")
        print("6. Save Characters")
        print("7. Add New Outfit")
        print("8. Add New Expression")
        print("9. Add New Pose")
        print("10. Generate AI Prompt")
        print("11. Exit")

        choice = input("Enter your choice: ").strip()
        if choice == "1":
            name = input("Enter character name: ").strip()
            if not name:
                print("Name is required.")
                continue
            category = input("Type (character/npc) [npc]: ").strip().lower() or "npc"
            badge = input("Badge (e.g. NPC, LS) [auto]: ").strip().upper() or None
            char = Character(
                name=name,
                height=input("Enter character height: ").strip(),
                personality=input("Enter personality: ").strip(),
                occupation=input("Enter occupation: ").strip(),
                hair=input("Enter hair description: ").strip(),
                eyes=input("Enter eye description: ").strip(),
                appearance=input("Enter overall appearance: ").strip(),
                outfits=parse_csv(input("Enter outfits (comma-separated): ")),
                expressions=parse_csv(input("Enter expressions (comma-separated): ")),
                poses=parse_csv(input("Enter poses (comma-separated): ")),
                backgrounds=parse_csv(input("Enter background ideas (comma-separated): ")),
                category=category,
                badge=badge,
                portrait=input("Portrait path/URL (optional): ").strip(),
            )
            characters.append(char)
            print("Character successfully created!")
        elif choice == "2":
            display_all_characters()
        elif choice == "3":
            search_character()
        elif choice == "4":
            edit_character()
        elif choice == "5":
            delete_character()
        elif choice == "6":
            save_characters()
        elif choice == "7":
            append_trait("outfits", "outfit")
        elif choice == "8":
            append_trait("expressions", "expression")
        elif choice == "9":
            append_trait("poses", "pose")
        elif choice == "10":
            generate_prompt()
        elif choice == "11":
            print("Thank you for using Character Studio!")
            break
        else:
            print("Invalid choice! Try again.")


if __name__ == "__main__":
    main()