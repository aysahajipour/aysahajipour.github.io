/**
 * Full code for the Instagram reels that say "comment KEYWORD and we send you the code".
 * Each one has a stable anchor on /code/ (e.g. /code/#bfs), which is the link the DM sends.
 * The Python listings run as they are and print exactly what `output` says.
 */
import { DIR, LANG } from "@/i18n/edition";

export type CodeFile = { name: string; code: string };
export type ReelCode = {
  id: string; keyword: string; title: string; summary: string;
  /** How it works, in a few short steps. */
  steps: readonly string[];
  files: readonly CodeFile[];
  output?: string;
  /** Show the files (HTML first, then CSS) rendered as a live page. */
  preview?: boolean;
};

export const reelCodes: readonly ReelCode[] = [
  {
    id: "bfs", keyword: "BFS", title: "شایعه توی کلاس با BFS",
    summary: "یک نفر شایعه را می‌داند و هر دقیقه به بغل‌دستی‌هایش می‌گوید. این کد حساب می‌کند کل کلاس کی می‌فهمد و چند نفر هیچ‌وقت نمی‌فهمند.",
    steps: [
      "کلاس یک جدول است و هر صندلی یک خانه‌ی آن.",
      "صف (queue) یعنی هرکس زودتر فهمیده، زودتر هم به بقیه می‌گوید.",
      "هر نفر یک دقیقه بعد از کسی که به او گفته باخبر می‌شود، پس بزرگ‌ترین عدد جواب ماست.",
    ],
    files: [{ name: "bfs.py", code: `from collections import deque

# S: کسی که شایعه را می‌داند
# .: دانش‌آموز
# #: صندلی خالی
classroom = [
    "....#..",
    "....###",
    ".###...",
    "...#...",
    ".S.#...",
    ".....#.",
    "##.....",
    ".......",
]


def spread(grid):
    rows, cols = len(grid), len(grid[0])
    start = next((r, c) for r in range(rows) for c in range(cols) if grid[r][c] == "S")
    minute = {start: 0}      # هر نفر در چه دقیقه‌ای فهمید
    queue = deque([start])

    while queue:
        r, c = queue.popleft()
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            seat = (r + dr, c + dc)
            inside = 0 <= seat[0] < rows and 0 <= seat[1] < cols
            if inside and grid[seat[0]][seat[1]] != "#" and seat not in minute:
                minute[seat] = minute[(r, c)] + 1
                queue.append(seat)
    return minute


minute = spread(classroom)
students = sum(cell != "#" for row in classroom for cell in row)
print("minutes:", max(minute.values()))
print("never heard it:", students - len(minute))` }],
    output: "minutes: 9\nnever heard it: 2",
  },
  {
    id: "map", keyword: "MAP", title: "از تجریش تا آزادی با Dijkstra",
    summary: "سریع‌ترین مسیر بین دو نقطه‌ی شهر، با همان الگوریتمی که پایه‌ی مسیریاب‌هاست. زمان‌ها فرضی‌اند؛ عددهای خودت را بگذار و دوباره اجرا کن.",
    steps: [
      "شهر یک گراف است: جاها نقطه‌اند و خیابان‌ها خط، با زمان هر مسیر.",
      "هر بار نزدیک‌ترین جای بررسی‌نشده را برمی‌داریم. heapq این کار را سریع می‌کند.",
      "اگر از آن‌جا مسیر کوتاه‌تری به همسایه پیدا شد، زمانش را به‌روز می‌کنیم.",
    ],
    files: [{ name: "dijkstra.py", code: `import heapq

# زمان‌ها فرضی‌اند (دقیقه)
roads = [
    ("تجریش", "پارک‌وی", 8),
    ("تجریش", "ونک", 14),
    ("پارک‌وی", "ونک", 7),
    ("پارک‌وی", "صادقیه", 19),
    ("ونک", "ولیعصر", 9),
    ("ولیعصر", "انقلاب", 6),
    ("انقلاب", "آزادی", 12),
    ("صادقیه", "آزادی", 6),
    ("ولیعصر", "صادقیه", 16),
]

graph = {}
for a, b, minutes in roads:
    graph.setdefault(a, []).append((b, minutes))
    graph.setdefault(b, []).append((a, minutes))


def fastest(start, goal):
    best = {start: 0}
    came_from = {}
    heap = [(0, start)]

    while heap:
        time, place = heapq.heappop(heap)   # نزدیک‌ترین جای بررسی‌نشده
        if place == goal:
            break
        if time > best[place]:
            continue                        # مسیر بهتری قبلاً پیدا شده
        for neighbor, minutes in graph[place]:
            new_time = time + minutes
            if new_time < best.get(neighbor, float("inf")):
                best[neighbor] = new_time
                came_from[neighbor] = place
                heapq.heappush(heap, (new_time, neighbor))

    path = [goal]
    while path[-1] != start:
        path.append(came_from[path[-1]])
    return best[goal], path[::-1]


time, path = fastest("تجریش", "آزادی")
print(time, "دقیقه")
print(" > ".join(path))` }],
    output: "33 دقیقه\nتجریش > پارک‌وی > صادقیه > آزادی",
  },
  {
    id: "cafe", keyword: "کد", title: "سایت کافه لیمو، قسمت ۲",
    summary: "کد قسمت دوم سری «سایت بساز با limestack». دو فایل را کنار هم در یک پوشه بگذار و index.html را در مرورگر باز کن.",
    steps: [
      "HTML اسکلت صفحه است: سربرگ، دکمه‌ی سفارش و منو.",
      "CSS رنگ، گردی دکمه و چیدن منو با grid را اضافه می‌کند.",
      "بخش @media در گوشی منو را دو ستونه و دکمه را تمام‌عرض می‌کند.",
    ],
    files: [
      { name: "index.html", code: `<!DOCTYPE html>
<html lang="${LANG}" dir="${DIR}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>کافه لیمو</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <h1>کافه لیمو</h1>
    <p>قهوه‌ی تازه، هر روز از ۸ صبح</p>
    <a class="btn" href="#menu">سفارش آنلاین</a>
  </header>

  <section class="menu" id="menu">
    <div class="item">☕ قهوه</div>
    <div class="item">🥐 کروسان</div>
    <div class="item">🧋 نوشیدنی سرد</div>
    <div class="item">🍰 کیک روز</div>
  </section>
</body>
</html>` },
      { name: "style.css", code: `* { box-sizing: border-box; margin: 0; }
body { font-family: Vazirmatn, Tahoma, sans-serif; }

header { background: #6b3f1d; color: #fff; padding: 32px 24px; }
header p { margin: 8px 0 20px; }

.btn {
  display: inline-block;
  background: #FF5A36;
  color: #fff;
  padding: 12px 28px;
  border-radius: 99px;
  text-align: center;
  text-decoration: none;
}

.menu {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  padding: 24px;
}
.item { background: #fff0dc; border-radius: 14px; padding: 20px 12px; text-align: center; }

/* گوشی */
@media (max-width: 600px) {
  .menu { grid-template-columns: 1fr 1fr; }
  .btn { width: 100%; }
}` },
    ],
    preview: true,
  },
];
