"""Computer Knowledge sub-patterns (Tier-II, Section III). The bank holds few questions, so every one was filed by
reading it: TAGS lists them as YYMMDD-number. The rules are for questions imported later."""
from taxbase import S, Tax

T = Tax("COMPUTER")
TAGS: dict[str, str] = {}


def ch(slug, parent, rows):
    pats = []
    for r in rows:
        s, name, rx, tags, d, a = r
        pats.append(S("cmp-" + s, name, rx, last=rx is None, d=d, a=a))
        for t in tags.split():
            assert t not in TAGS, t
            TAGS[t] = "cmp-" + s
    T.chapter(slug, parent, pats)


ch("computer-fundamentals", ("cmp-core-fundamentals", "Computer basics", "Generations, units, buses and how a computer works.", "Learn the short lists: generations, units, bus types."), [
    ("fun-types", "Generations & types of computer", r"generation|laptop|notebook|super ?computer|mainframe|mini ?computer|father of (?:the )?computer", "230303-11 230307-04",
     "Which generation used which technology; kinds of computer.", "1st vacuum tube, 2nd transistor, 3rd IC, 4th microprocessor (VLSI), 5th AI / ULSI."),
    ("fun-units", "Units, codes & number systems", r"ascii|unicode|\bbits?\b.*\b(?:size|equal)|\bbytes?\b|binary|hexadecimal|octal|bandwidth|compression", "250120-17 230307-05 260119-09",
     "Bits, bytes, ASCII, bandwidth, compression.", "ASCII is a 7-bit code stored in one byte (8 bits); 1 KB = 1024 bytes."),
    ("fun-cycle", "Buses, control unit & instruction cycle", r"\bbus(?:es)?\b|control unit|instruction cycle|fetch|instruction register|program counter|\bmar\b|address register|buffer register", "230307-17 260119-15 260119-17 230302-15 230306-15 230307-06 231026-16",
     "Registers and buses used while an instruction is fetched, decoded and run.", "PC = next address, MAR = address in use, MBR/MDR = data, IR = current instruction."),
    ("fun-other", "Other computer basics", None, "260119-14", "Basics that fit no other type.", "Eliminate options that describe a different component."),
])
ch("hardware-memory", ("cmp-core-hardware", "Hardware & memory", "CPU, memory, storage, devices and ports.", "Fix the memory order by speed: registers, cache, RAM, SSD, hard disk, tape."), [
    ("hw-ports", "Ports & connectors", r"\bports?\b|connector|\bvga\b|hdmi|displayport|\busb\b|ps/2|rs-?232|handshak", "230306-02 230303-04 230307-14 260119-11 230302-16 260119-06",
     "Name or property of a port.", "Parallel = line printer port; PS/2 = keyboard/mouse; VGA = 15 pins; serial sends one bit at a time."),
    ("hw-cache-registers", "Cache memory & registers", r"\bcache\b|registers?\b", "230302-04 230302-05 230302-14 230303-07 230306-05 231026-12 231026-15",
     "What cache or a register does and where it sits.", "Registers are inside the CPU and fastest; cache sits between CPU and main memory."),
    ("hw-ram-rom", "RAM & ROM", r"\bram\b|\brom\b|\bdram\b|\bsram\b|eeprom|eprom|volatile|address lines|main memory|primary memory", "231026-06 250118-09 250118-16 250118-18 250120-02 260119-07 230306-19",
     "Volatile and non-volatile primary memory and their types.", "RAM is volatile; ROM keeps the BIOS. DRAM needs refreshing, SRAM does not. 2^n locations need n address lines."),
    ("hw-storage", "Secondary storage & backup", r"\bdisks?\b|flash drive|pen drive|solid.state|\bssd\b|magnetic|\btape\b|optical|\bdvd\b|secondary memory|backup|snapshot|memory card", "230306-03 230306-17 230307-20 230302-03 230303-06 230307-03 231026-09 260119-02",
     "Disks, tapes, SSD, flash drives and backups.", "Magnetic: hard disk, floppy, tape. Optical: CD, DVD, Blu-ray. Electronic: SSD, pen drive, memory card."),
    ("hw-cpu", "CPU: ALU, CU & cores", r"\bcpu\b|central processing|arithmetic logic|\balu\b|\bcores?\b|microprocessor", "230303-09 230306-14 250118-17 250120-16",
     "Parts and work of the processor.", "ALU does arithmetic and logic, CU directs, registers hold data for the moment."),
    ("hw-io", "Input & output devices", r"input devices?|output devices?|printer|scanner|monitor|visual display|keyboard|\bmouse\b|optical character|\bocr\b|\bomr\b|\bmicr\b|touch ?screen", "230302-10 230306-12 230303-02 230307-19 231026-20",
     "Name, kind or property of a device.", "OCR reads characters, OMR marks, MICR bank cheques. Touchscreen is both input and output."),
    ("hw-other", "Other hardware & memory", None, "", "Hardware questions of no other type.", "Place the part: processor, memory, storage or device."),
])
ch("software", ("cmp-core-software", "Software", "System and application software.", "System software runs the machine; application software does the user's work."), [
    ("sw-types", "System & application software", r"system software|application software|\bserver\b|utility|compiler|interpreter|open.source|freeware|libreoffice", "230306-08 250120-05 230307-02",
     "Kinds of software and examples.", "OS, drivers and utilities are system software; office suites and browsers are applications."),
    ("sw-files", "File extensions", r"file extension|extension|\.exe|\.docx?|\.pdf", "250120-01", "Which extension belongs to which file.", ".exe / .msi install, .docx Word, .xlsx Excel, .pptx PowerPoint."),
    ("sw-other", "Other software", None, "", "Software questions of no other type.", "Decide first: system, utility or application."),
])
ch("operating-systems", ("cmp-core-os", "Operating system", "Windows tools and settings.", "Know what each Windows tool is for."), [
    ("os-explorer", "File Explorer & finding files", r"file explorer|windows explorer|hidden items|locating|folder", "231026-05 250118-15 250118-19 230303-15", "What File Explorer does and shows.", "View tab: layout and hidden items. Left pane: folders; right pane: contents."),
    ("os-tools", "Control Panel, Task Manager & settings", r"control panel|task manager|user account control|\buac\b|patch|updates?|password", "230302-07 230307-15 250118-06 250118-14 250120-03 250120-20", "Which tool changes, watches or protects the system.", "Control Panel = settings and programs; Task Manager = running processes; UAC = asks before system changes."),
    ("os-other", "Functions & other questions on the OS", None, "250120-13", "Memory, process and file management by the OS.", "The OS manages memory, processes, devices and files."),
])
ch("ms-office", ("cmp-core-office", "MS Office in general", "Questions on the Office suite as a whole.", "Match program to work: Word, Excel, PowerPoint, Access, Outlook."), [
    ("office-general", "MS Office suite", None, "", "Questions on Office as a whole.", "Match program to work: Word, Excel, PowerPoint, Access, Outlook."),
])
ch("ms-word", ("cmp-core-word", "MS Word", "Formatting, layout and printing in Word.", "Remember the tab: Home = font and paragraph, Layout = page, View = display."), [
    ("word-interface", "Ribbon, tabs & Quick Access Toolbar", r"quick access|ribbon|title bar|status bar|\btabs?\b|dialog box can be found", "230303-08 230306-18 231026-03", "Where a command is, and what a bar shows.", "Quick Access Toolbar by default: Save, Undo, Redo."),
    ("word-print", "Page setup & printing", r"print|page setup|margin|orientation|section break|header|footer", "230302-06 231026-18 260119-16", "Print choices, preview, sections, page setup.", "A section break lets one part have its own margins, orientation and headers."),
    ("word-format", "Font, paragraph & styles", r"font|paragraph|line spacing|shading|align|styles?\b|indent|bullet|heading", "230302-11 230303-20 230307-12 250118-11 250120-10 260119-13", "Text effects, spacing, alignment and styles.", "A style keeps headings alike everywhere; direct formatting overrides it for one place."),
    ("word-other", "Other MS Word questions", None, "", "Word questions of no other type.", "Think of the tab that holds the command."),
])
ch("ms-excel", ("cmp-core-excel", "MS Excel", "Cells, functions and data tools.", "Write the formula and work it out on a tiny example."), [
    ("excel-functions", "Functions & formulas", r"function|formula|=\s?[a-z]+\s?\(|\bsum\b|count|match|vlookup|average", "230303-10 230306-13 230307-18 231026-10 250120-14 260119-10", "What a function does or returns.", "COUNT counts numbers only, COUNTA non-empty cells, COUNTIF by condition; MATCH gives a position."),
    ("excel-data", "Sort, filter & charts", r"filter|\bsort|chart|pivot|validation|conditional formatting", "260119-19", "Tools that show or arrange data.", "Filter hides rows without deleting them; sort changes their order."),
    ("excel-cells", "Cells, rows, columns & the worksheet", r"\bcells?\b|worksheet|\brows?\b|columns?|workbook|ribbon", "230302-02 230302-08 230303-13 231026-07 250118-20 250120-12", "Cell address, rows and columns, screen parts.", "Column letter first, then row number: column A, row 10 is A10."),
    ("excel-other", "Other MS Excel questions", None, "", "Excel questions of no other type.", "Try the step in mind on a small sheet."),
])
ch("ms-powerpoint", ("cmp-core-ppt", "MS PowerPoint", "Making and showing slides.", "Follow the steps as on the screen."), [
    ("ppt-design", "Templates, placeholders & slides", r"template|placeholder|theme|layout|insert|blank|master", "250118-02 250118-12 250120-09 260119-20", "Creating slides and keeping their design even.", "Templates and placeholders keep positions and styles the same on every slide."),
    ("ppt-show", "Running a slide show", r"slide ?show|\bpresent(?:ing|er)\b|transition|animation", "250120-07", "Starting, moving through and ending a show.", "F5 = from the start, Shift + F5 = from this slide, Esc = end."),
    ("ppt-other", "Other PowerPoint questions", None, "", "PowerPoint questions of no other type.", "Follow the steps as on the screen."),
])
ch("keyboard-shortcuts", ("cmp-core-shortcuts", "Keyboard shortcuts", "Key combinations in Windows, browsers and Office.", "Practise them on a keyboard; note the ones that differ between programs."), [
    ("key-excel", "Shortcuts in Excel", r"excel|worksheet|workbook", "230306-11 230307-07 250118-04 260119-08", "Key combination used in Excel.", "Shift + Space = row, Ctrl + Space = column, Alt + Enter = new line in a cell."),
    ("key-word", "Shortcuts in Word", r"ms.?word|microsoft word|\bword\b|document", "230302-18 230306-04 230307-11 250118-07 250120-06", "Key combination used in Word.", "Ctrl + E centre, L left, R right, J justify, M indent, K link."),
    ("key-browser", "Shortcuts in a web browser", r"browser|web ?page|google|bookmark", "230302-17 230303-17", "Key combination used in a browser.", "F5 reload, Ctrl + D bookmark, Ctrl + T new tab, Ctrl + H history."),
    ("key-windows", "Shortcuts in Windows", None, "230306-06 230306-10 231026-13 231026-19 260119-03", "Key combination used in Windows itself.", "Win + E Explorer, Win + L lock, Win + D desktop, Alt + Enter properties."),
])
ch("internet-networking", ("cmp-core-internet", "Internet, e-mail & networks", "E-mail, browsers, devices and protocols.", "Match device to OSI layer: hub 1, switch 2, router 3, gateway all."), [
    ("net-email", "E-mail", r"e-?mail|gmail|outlook|outbox|inbox|\bcc\b|\bbcc\b|mime", "230302-12 230303-12 230306-16 230307-13 231026-02 231026-04 250118-05 250118-13 250120-04 250120-19", "Folders, buttons and parts of e-mail.", "Reply = sender only, Reply all = everyone, Forward = someone new; Outbox = waiting to be sent."),
    ("net-browser", "Web browsers", r"browser|chrome|firefox|mosaic|rendering", "230303-03 230307-10 230307-16 231026-11", "Browsers and how they show pages.", "Browsers: Chrome, Edge, Firefox, Safari, Opera. The rendering engine draws the page."),
    ("net-devices", "Network devices & media", r"switch|router|gateway|\bhub\b|bridge|repeater|modem|network attached|\bnas\b|fib(?:er|re)|cable|\blan\b|\bwan\b", "230302-19 230303-14 230303-18 230306-07 230307-01 231026-08 250118-08 250120-11 250120-15", "Which device or cable does the job.", "Switch forwards by MAC address, router by IP address, gateway converts protocols."),
    ("net-protocols", "Protocols, OSI layers & internet services", r"protocol|\bosi\b|\btcp\b|\bhttp|\bftp\b|\bip\b|\bdns\b|upload|download|service provider|\bisp\b|webrtc|\burl\b", "230302-09 230303-19 230306-20 231026-01 250118-01 260119-05", "Rules, layers and services of the internet.", "OSI from below: Physical, Data link, Network, Transport, Session, Presentation, Application."),
    ("net-other", "Other internet & network questions", None, "", "Network questions of no other type.", "Decide first: device, protocol or service."),
])
ch("computer-security", ("cmp-core-security", "Computer security", "Threats and ways to guard against them.", "Tell threats apart by how they spread and what they do."), [
    ("sec-malware", "Virus, worm, Trojan & other malware", r"virus|\bworm|trojan|malware|adware|spyware|ransomware|key ?logger|cookies?|infected", "230306-09 230302-01 230302-13 230302-20 230303-01 230303-05 230303-16 230306-01 230307-08 230307-09 231026-17 250118-10 250120-18 260119-12",
     "Name the threat from its behaviour.", "Virus needs a host file, worm spreads by itself, Trojan pretends to be useful, ransomware locks files."),
    ("sec-protect", "Encryption, hashing, firewall & safe use", None, "231026-14 250118-03 250120-08 260119-01 260119-04 260119-18", "How data and networks are protected.", "Encryption = secrecy, hashing = integrity, firewall = filters traffic. Symmetric = one shared key."),
])

if __name__ == "__main__":
    import json
    from pathlib import Path
    out = Path(__file__).resolve().parents[1] / "_out" / "other_questions.jsonl"
    codes = [r["code"] for r in map(json.loads, out.open(encoding="utf-8")) if r["subj"] == "COMPUTER"]
    short = {f"{c.split('-')[1][2:]}-{c.split('-')[2][1:]}": c for c in codes}
    print(len(codes), "questions; untagged:", sorted(set(short) - set(TAGS)), "unknown:", sorted(set(TAGS) - set(short)))
    (Path(__file__).parent / "answer_tags_computer.txt").write_text("".join(f"{short[t]} {s}\n" for t, s in sorted(TAGS.items())), encoding="utf-8")
