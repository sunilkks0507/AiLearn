(function (G) {
  const A = (G.AiLearn = G.AiLearn || {});
  const lesson = (why, explain, example, pitfalls, keyIdea) => ({ why, explain, example, pitfalls, keyIdea });
  const py = (c) => "```python\n" + c + "\n```";
  // item with a runnable snippet: `run.out` is verified against real Python by tools/verify-python.js
  const out = (id, level, text, code, expected, choices, answer, why) => ({ id, type: "mcq", level, q: text + "\n\n" + py(code), choices, answer, why, run: { code, out: expected } });

  (A.courses = A.courses || []).push({
    id: "python-fundamentals",
    title: "Python: From First Line to Real Programs",
    tagline: "Write, read, debug and test Python well enough to automate real work.",
    domain: "technical",
    outcome: "write small, tested Python programs using functions, data structures, files, errors and classes, and read other people's code and tracebacks.",
    reference: "**Python 3 cheat-sheet**\n\n| Task | Example |\n|---|---|\n| Slice | `s[1:4]`, `s[::-1]` |\n| f-string | `f\"{name} is {age + 1}\"` |\n| Count items | `d[k] = d.get(k, 0) + 1` |\n| Comprehension | `[x * x for x in xs if x > 0]` |\n| Safe file read | `with open(path) as f:` |\n| Error handling | `try: ... except ValueError: ...` |\n\nEvery 'what does this print?' question is executed against real Python 3 when the course is tested.",
    stages: [
      { id: "s1", title: "First programs", level: "Novice", outcome: "Use values, strings, conditions and loops to write simple scripts." },
      { id: "s2", title: "Structuring data and code", level: "Advanced beginner", outcome: "Choose the right collection and organise logic into functions." },
      { id: "s3", title: "Idiomatic, robust Python", level: "Competent", outcome: "Write Pythonic iteration, handle errors and files, and model things with classes." },
      { id: "s4", title: "Professional habits", level: "Proficient", outcome: "Debug methodically and protect your code with automated tests." }
    ],
    skills: [
      {
        id: "values-variables", stage: "s1", title: "Values, types and operators", summary: "Numbers, strings, booleans, variables and arithmetic.", prereqs: [], minutes: 12,
        lesson: lesson(
          "Everything in Python is built from values and the operators that combine them.",
          [
            "A **variable** is a name bound to a value: `x = 5`. Python is **dynamically typed**: the value has a type (`int`, `float`, `str`, `bool`), and the name can later be rebound to a value of a different type. `type(x)` tells you what you have.",
            "Arithmetic: `+ - *` as expected; `/` is **true division** and always gives a float (`7 / 2` is `3.5`); `//` is **floor division** (`7 // 2` is `3`); `%` is the remainder; `**` is exponentiation and is **right-associative**, so `2 ** 3 ** 2` means `2 ** (3 ** 2)`.",
            "Floats are binary approximations, so `0.1 + 0.2` is `0.30000000000000004`. Never compare floats with `==`; use `math.isclose` or round."
          ],
          { title: "Reading a few lines", body: "```python\nprice = 20\nqty = 3\ntotal = price * qty   # 60\nshare = total / 4      # 15.0 (a float)\nboxes = total // 25    # 2\nleft = total % 25      # 10\n```\n1. `/` returns a float even when the division is exact.\n2. `//` and `%` split 60 into 2 whole boxes of 25 with 10 left over." },
          ["Using `=` (assignment) where `==` (comparison) is meant.", "Comparing floats for exact equality."],
          "Names point to typed values; `/` gives floats, `//` floors, `**` binds right to left."
        ),
        items: [
          out("vv-1", 1, "What does this print?", "print(type(3.0))", "<class 'float'>", ["<class 'float'>", "<class 'int'>", "<class 'str'>", "<class 'decimal'>"], 0, "`3.0` has a decimal point, so it is a `float` even though its value is a whole number."),
          out("vv-2", 2, "What does this print?", "print(7 // 2, 7 % 2, 7 / 2)", "3 1 3.5", ["3 1 3.5", "3.5 1 3", "3 1 3", "4 1 3.5"], 0, "`//` floors to 3, `%` gives the remainder 1, and `/` always produces a float: 3.5."),
          out("vv-3", 2, "What does this print?", "print(2 ** 3 ** 2)", "512", ["512", "64", "36", "216"], 0, "`**` is right-associative: `3 ** 2` is 9 first, then `2 ** 9` is 512. The left-to-right reading gives 64."),
          { id: "vv-4", type: "short", level: 1, q: "Which built-in function tells you an object's type?\n\n`____(42)`", answers: ["type"], why: "`type(42)` returns `<class 'int'>`." },
          out("vv-5", 2, "Is this valid Python? What gets printed?", "x = 5\nx = 'five'\nprint(x)", "five", ["It is valid and prints five (names can be rebound to any type)", "TypeError", "SyntaxError", "It prints 5"], 0, "Python is dynamically typed: a name is just a label that can be rebound to a different value of any type."),
          { id: "vv-6", type: "explain", level: 3, q: "Why does `0.1 + 0.2 == 0.3` evaluate to `False` in Python, and how should you compare floats safely?", model: "Floats are stored in binary, and numbers like 0.1 and 0.2 can't be represented exactly, so their sum is 0.30000000000000004, not exactly 0.3. Compare with a tolerance, for example `math.isclose(a, b)`, or round to a sensible number of digits, or use `decimal.Decimal` when exact decimal arithmetic matters (such as money).", checklist: ["Explains binary floating-point can't represent 0.1 exactly", "Suggests a tolerance comparison such as math.isclose or rounding", "Mentions Decimal for exact decimal needs (optional bonus)"], why: "This is a property of floating point in every language, not a Python bug.", run: { code: "print(0.1 + 0.2 == 0.3)", out: "False" } }
        ]
      },
      {
        id: "strings-fstrings", stage: "s1", title: "Strings and f-strings", summary: "Indexing, slicing, methods and formatting.", prereqs: ["values-variables"], minutes: 12,
        lesson: lesson(
          "Most real programs spend much of their time reading, cleaning and building text.",
          [
            "Strings are **sequences**: `s[0]` is the first character, `s[-1]` the last. A **slice** `s[a:b]` takes characters from index `a` up to but **not including** `b`, and `s[::-1]` reverses. Strings are **immutable**: you can't assign to `s[0]`; you build a new string instead.",
            "Useful methods return new strings: `.strip()`, `.lower()`, `.upper()`, `.replace(old, new)`, `.split(sep)` (to a list) and `sep.join(list)` (back to a string).",
            "**f-strings** embed expressions: `f\"{name} is {age + 1} next year\"`. Prefer them over string concatenation."
          ],
          { title: "Cleaning a name", body: "```python\nraw = '  asha KUMAR '\nclean = raw.strip().title()   # 'Asha Kumar'\nfirst = clean.split()[0]      # 'Asha'\nprint(f'Hello, {first}!')\n```\nMethod calls chain left to right, each returning a new string." },
          ["Forgetting that the slice end is exclusive.", "Expecting methods like `.upper()` to change the original string. They return a new one."],
          "Strings are immutable sequences: slice, call methods that return new strings, and format with f-strings."
        ),
        items: [
          out("sf-1", 1, "What does this print?", "s = 'python'\nprint(s[0], s[-1])", "p n", ["p n", "p python", "y n", "p o"], 0, "Index 0 is the first character; -1 counts from the end."),
          out("sf-2", 2, "What does this print?", "print('python'[1:4])", "yth", ["yth", "ytho", "pyth", "tho"], 0, "A slice starts at index 1 and stops before index 4: characters at 1, 2, 3."),
          out("sf-3", 2, "What does this print?", "name = 'Asha'\nage = 30\nprint(f'{name} is {age + 1} next year')", "Asha is 31 next year", ["Asha is 31 next year", "Asha is 30 next year", "{name} is {age + 1} next year", "Asha is age + 1 next year"], 0, "Inside an f-string, braces hold ordinary expressions, evaluated at runtime."),
          out("sf-4", 2, "What does this print?", "s = '  hello  '\nprint(s.strip().upper())", "HELLO", ["HELLO", "  HELLO  ", "hello", "Hello"], 0, "`strip()` removes surrounding whitespace, then `upper()` converts the result."),
          out("sf-5", 3, "What happens when this runs?", "s = 'abc'\ntry:\n    s[0] = 'z'\nexcept TypeError:\n    print('TypeError')", "TypeError", ["A TypeError: strings are immutable", "s becomes 'zbc'", "A SyntaxError", "Nothing happens"], 0, "You can't assign to an index of a string. Build a new one, for example `'z' + s[1:]`."),
          { id: "sf-6", type: "short", level: 2, q: "Complete the method that splits text into a list:\n\n`'a,b,c'.____(',')`  →  `['a', 'b', 'c']`", answers: ["split"], why: "`str.split(sep)` returns a list of the pieces; `sep.join(pieces)` reverses it." }
        ]
      },
      {
        id: "control-flow", stage: "s1", title: "Conditions and loops", summary: "if/elif/else, for, while, range, break and continue.", prereqs: ["values-variables"], minutes: 15,
        lesson: lesson(
          "Control flow is what turns a list of statements into a program that makes decisions and repeats work.",
          [
            "`if / elif / else` run the first branch whose condition is true. Python uses **indentation** (conventionally 4 spaces) to define blocks, so it is part of the syntax.",
            "**Truthiness:** empty collections, `0`, `''` and `None` count as false; most other values are true. Note that `'0'` (a non-empty string) is **true**.",
            "`for x in iterable:` loops over items; `range(start, stop, step)` produces numbers up to but **not including** `stop`. `while cond:` repeats while the condition holds. `break` leaves the loop; `continue` skips to the next iteration."
          ],
          { title: "FizzBuzz, the classic", body: "```python\nfor n in range(1, 16):\n    if n % 15 == 0:\n        print('FizzBuzz')\n    elif n % 3 == 0:\n        print('Fizz')\n    elif n % 5 == 0:\n        print('Buzz')\n    else:\n        print(n)\n```\nThe most specific test (`% 15`) must come first, because `elif` stops at the first true branch." },
          ["Off-by-one with `range`: `range(5)` is 0 to 4.", "Infinite `while` loops where the condition never changes."],
          "Indentation defines blocks, the first true branch wins, and range stops before its end."
        ),
        items: [
          out("cf-1", 1, "What does this print?", "for i in range(3):\n    print(i)", "0 1 2", ["0, 1, 2", "1, 2, 3", "0, 1, 2, 3", "1, 2"], 0, "`range(3)` yields 0, 1, 2. The stop value is excluded."),
          out("cf-2", 2, "What does this print?", "print(list(range(2, 10, 3)))", "[2, 5, 8]", ["[2, 5, 8]", "[2, 5, 8, 11]", "[3, 6, 9]", "[2, 3, 4]"], 0, "Start at 2 and add 3 each time while below 10: 2, 5, 8."),
          out("cf-3", 2, "What does this print?", "print(bool([]), bool('0'), bool(0))", "False True False", ["False True False", "False False False", "True True False", "False True True"], 0, "An empty list is falsy, the string '0' is a non-empty string so it's truthy, and the number 0 is falsy."),
          out("cf-4", 2, "What does this print?", "for n in [1, 2, 3]:\n    if n == 2:\n        continue\n    print(n)", "1 3", ["1, 3", "1", "1, 2, 3", "2"], 0, "`continue` skips the rest of the loop body for n == 2."),
          out("cf-5", 3, "What does this print?", "x = 10\nwhile x > 0:\n    x -= 4\nprint(x)", "-2", ["-2", "2", "0", "-4"], 0, "x goes 10, 6, 2, then -2, and the loop stops because -2 > 0 is false."),
          { id: "cf-6", type: "short", level: 2, q: "Which keyword skips straight to the next iteration of a loop?", answers: ["continue"], why: "`continue` skips the remaining body for this iteration; `break` leaves the loop entirely." }
        ]
      },
      {
        id: "lists-tuples", stage: "s2", title: "Lists and tuples", summary: "Ordered collections, slicing, mutation and aliasing.", prereqs: ["strings-fstrings", "control-flow"], minutes: 15,
        lesson: lesson(
          "Lists are Python's workhorse. Understanding that they are mutable, and shared by reference, prevents a whole class of bugs.",
          [
            "A **list** is an ordered, **mutable** sequence: `append`, `pop`, `insert`, `sort`. Slicing works like strings and always makes a new list. A **tuple** `(1, 2)` is an ordered, **immutable** sequence, handy for fixed groups of values and as dictionary keys.",
            "Assignment never copies: `b = a` makes both names refer to the **same list**, so changing one changes the other. Copy explicitly with `a.copy()` or `a[:]`.",
            "`sorted(xs)` returns a **new** sorted list; `xs.sort()` sorts in place and returns `None`."
          ],
          { title: "The aliasing surprise", body: "```python\na = [1, 2]\nb = a          # same list, two names\nb.append(3)\nprint(a)       # [1, 2, 3]\n\nc = a.copy()   # independent copy\nc.append(4)\nprint(a)       # still [1, 2, 3]\n```" },
          ["Assigning `b = a` and expecting a copy.", "Writing `xs = xs.sort()`, which sets `xs` to `None`."],
          "Lists mutate in place and assignment shares them; copy when you need independence."
        ),
        items: [
          out("lt-1", 1, "What does this print?", "nums = [3, 1, 2]\nnums.append(4)\nprint(nums)", "[3, 1, 2, 4]", ["[3, 1, 2, 4]", "[4, 3, 1, 2]", "[1, 2, 3, 4]", "[3, 1, 2]"], 0, "`append` adds one item at the end, in place."),
          out("lt-2", 2, "What does this print?", "a = [1, 2]\nb = a\nb.append(3)\nprint(a)", "[1, 2, 3]", ["[1, 2, 3]", "[1, 2]", "[3]", "An error"], 0, "`b = a` doesn't copy. Both names point at the same list, so the append shows through `a`."),
          out("lt-3", 2, "What does this print?", "a = [1, 2, 3, 4, 5]\nprint(a[1:4], a[::-1])", "[2, 3, 4] [5, 4, 3, 2, 1]", ["[2, 3, 4] [5, 4, 3, 2, 1]", "[2, 3, 4, 5] [5, 4, 3, 2, 1]", "[1, 2, 3, 4] [1, 2, 3, 4, 5]", "[2, 3] [5, 4, 3, 2]"], 0, "The slice `1:4` takes indices 1 to 3. A step of -1 reverses the list."),
          out("lt-4", 2, "What does this print?", "nums = [3, 1, 2]\nr = nums.sort()\nprint(r)", "None", ["None", "[1, 2, 3]", "[3, 1, 2]", "An error"], 0, "`list.sort()` sorts in place and returns `None`. Use `sorted(nums)` for a new list."),
          out("lt-5", 3, "What does this print?", "t = (1, [2, 3])\nt[1].append(4)\nprint(t)", "(1, [2, 3, 4])", ["(1, [2, 3, 4])", "A TypeError, because tuples are immutable", "(1, [2, 3])", "(1, 2, 3, 4)"], 0, "The tuple itself can't be changed (it always holds the same two objects), but the list inside it is mutable."),
          { id: "lt-6", type: "short", level: 2, q: "Make an independent copy of list `a`:\n\n`b = a.____()`", answers: ["copy"], why: "`a.copy()` (or `a[:]` or `list(a)`) creates a new list with the same items." }
        ]
      },
      {
        id: "dicts-sets", stage: "s2", title: "Dictionaries and sets", summary: "Key-value lookups, counting and uniqueness.", prereqs: ["lists-tuples"], minutes: 15,
        lesson: lesson(
          "Choosing the right collection often decides whether code is simple and fast or convoluted and slow.",
          [
            "A **dict** maps keys to values: `d = {'a': 1}`; `d['a']` looks up (raising `KeyError` if missing), `d.get('b', 0)` returns a default instead, `.items()` gives (key, value) pairs. Dicts remember **insertion order**.",
            "A **set** holds unique items and supports fast membership tests (`x in s`), plus union `|`, intersection `&` and difference `-`. Keys and set members must be **hashable** (immutable): strings, numbers, tuples of those.",
            "Dicts and sets use hashing, so `x in my_set` takes roughly constant time, while `x in my_list` scans the list."
          ],
          { title: "Counting words", body: "```python\ncounts = {}\nfor word in 'to be or not to be'.split():\n    counts[word] = counts.get(word, 0) + 1\nprint(counts)   # {'to': 2, 'be': 2, 'or': 1, 'not': 1}\n```\n`get(word, 0)` supplies 0 the first time a word is seen, so no `KeyError`." },
          ["Using a list when you only ever test membership. A set is much faster for large data.", "Using `d[k]` on a possibly missing key without `get` or `in`."],
          "Dicts for lookups and counting, sets for uniqueness and fast membership."
        ),
        items: [
          out("ds-1", 1, "What does this print?", "d = {'a': 1}\nprint(d['a'], d.get('b', 0))", "1 0", ["1 0", "1 None", "KeyError", "a 0"], 0, "`d['a']` is 1; `d.get('b', 0)` returns the default 0 rather than raising."),
          out("ds-2", 2, "What does this print?", "counts = {}\nfor ch in 'banana':\n    counts[ch] = counts.get(ch, 0) + 1\nprint(counts)", "{'b': 1, 'a': 3, 'n': 2}", ["{'b': 1, 'a': 3, 'n': 2}", "{'a': 3, 'b': 1, 'n': 2}", "{'b': 1, 'a': 1, 'n': 1}", "KeyError"], 0, "Counts: b=1, a=3, n=2. Dicts keep insertion order: b, a, n."),
          out("ds-3", 2, "What does this print?", "print(len({1, 2, 2, 3, 3, 3}))", "3", ["3", "6", "4", "1"], 0, "A set keeps one copy of each distinct value: {1, 2, 3}."),
          out("ds-4", 2, "What does this print?", "d = {'x': 1, 'y': 2}\nprint(list(d.keys()))", "['x', 'y']", ["['x', 'y']", "[1, 2]", "[('x', 1), ('y', 2)]", "{'x', 'y'}"], 0, "`.keys()` yields the keys; `.values()` the values; `.items()` the pairs."),
          { id: "ds-5", type: "mcq", level: 3, q: "You must test whether a value is in a collection of a million items, thousands of times. Which collection is the best choice?", choices: ["A set (hash lookup, roughly constant time)", "A list (a linear scan each time)", "A tuple", "They are all equally fast"], answer: 0, why: "Sets (and dict keys) use hashing, so membership checks don't slow down as the collection grows. A list must scan." },
          { id: "ds-6", type: "short", level: 2, q: "Look up a key but return a default instead of raising `KeyError`:\n\n`d.____('k', 0)`", answers: ["get"], why: "`dict.get(key, default)` never raises for a missing key." }
        ]
      },
      {
        id: "functions", stage: "s2", title: "Functions", summary: "Parameters, return values, defaults and scope.", prereqs: ["control-flow", "lists-tuples"], minutes: 15,
        lesson: lesson(
          "Functions are how you stop repeating yourself, name ideas and test pieces separately.",
          [
            "`def name(params): ...` defines a function; `return value` sends a result back. A function with no `return` returns **`None`**. Arguments can be positional, keyword (`f(x=1)`) or have **defaults** (`def greet(name='world')`).",
            "Variables created inside a function are **local**: assigning to `x` inside doesn't change a global `x`. Prefer passing values in and returning results over using globals.",
            "**Mutable default trap:** a default like `items=[]` is created **once**, when the function is defined, and shared across calls. Use `items=None` and create the list inside."
          ],
          { title: "Fixing the shared default", body: "```python\ndef add_item(x, items=None):\n    if items is None:\n        items = []\n    items.append(x)\n    return items\n```\nNow each call without an `items` argument gets a **fresh** list." },
          ["Forgetting `return` and getting `None`.", "Using a list or dict as a default argument."],
          "Functions take values in and return values out; never use a mutable default."
        ),
        items: [
          out("fn-1", 1, "What does this print?", "def add(a, b):\n    return a + b\n\nprint(add(2, 3))", "5", ["5", "None", "23", "An error"], 0, "The function returns the sum, which `print` displays."),
          out("fn-2", 2, "What does this print?", "def f():\n    pass\n\nprint(f())", "None", ["None", "pass", "0", "An error"], 0, "A function with no `return` statement returns `None`."),
          out("fn-3", 2, "What does this print?", "def greet(name='world'):\n    return 'hi ' + name\n\nprint(greet(), greet('Ben'))", "hi world hi Ben", ["hi world hi Ben", "hi hi", "hi name hi Ben", "An error"], 0, "With no argument the default 'world' is used."),
          out("fn-4", 3, "What does this print?", "def add_item(x, items=[]):\n    items.append(x)\n    return items\n\nprint(add_item(1), add_item(2))", "[1, 2] [1, 2]", ["[1, 2] [1, 2]", "[1] [2]", "[1] [1, 2]", "[1, 2] [2]"], 0, "The default list is created once and shared. Both calls append to the same list, and both results refer to it."),
          out("fn-5", 2, "What does this print?", "x = 1\n\ndef f():\n    x = 2\n\nf()\nprint(x)", "1", ["1", "2", "None", "An error"], 0, "Assigning inside `f` creates a **local** `x`; the global `x` is untouched."),
          { id: "fn-6", type: "explain", level: 3, q: "Why is `def f(items=None): if items is None: items = []` the standard fix for mutable default arguments?", model: "Default values are evaluated once, when the function is defined, so a default list is shared by every call and accumulates changes. Using `None` as a sentinel and creating a new list inside the function body gives each call its own fresh list.", checklist: ["Defaults are evaluated once at definition time", "A shared mutable default accumulates state across calls", "`None` sentinel plus creating the list inside gives a fresh one each call"], why: "This is one of the most common Python gotchas and a frequent interview question." }
        ]
      },
      {
        id: "comprehensions-iteration", stage: "s3", title: "Comprehensions and iteration tools", summary: "Pythonic loops: comprehensions, enumerate, zip and sort keys.", prereqs: ["dicts-sets", "functions"], minutes: 15,
        lesson: lesson(
          "Idiomatic Python is shorter and clearer. These tools replace most index-juggling loops.",
          [
            "A **list comprehension** builds a list in one expression: `[x * x for x in xs if x > 0]`. There are dict `{k: v for ...}` and set `{x for ...}` versions, and a **generator expression** `(x * x for x in xs)` that produces items lazily.",
            "`enumerate(xs, start=1)` gives `(index, item)` pairs; `zip(a, b)` pairs items from two iterables, stopping at the shorter one.",
            "`sorted(xs, key=func)` sorts by a computed key, for example `key=len` or `key=lambda p: p['age']`."
          ],
          { title: "From loop to comprehension", body: "```python\nsquares = []\nfor n in range(10):\n    if n % 2 == 0:\n        squares.append(n * n)\n\nsquares = [n * n for n in range(10) if n % 2 == 0]\n```\nRead it as: *the square of n, for each n in range(10), if n is even.*" },
          ["Cramming too much logic into one comprehension. If it needs more than one line, use a loop.", "Forgetting that a generator can only be consumed once."],
          "Say what you want (comprehension, zip, enumerate, key=) instead of how to index it."
        ),
        items: [
          out("ci-1", 1, "What does this print?", "print([x * x for x in range(4)])", "[0, 1, 4, 9]", ["[0, 1, 4, 9]", "[1, 4, 9, 16]", "[0, 1, 2, 3]", "[0, 2, 4, 6]"], 0, "`range(4)` is 0..3, and each is squared."),
          out("ci-2", 2, "What does this print?", "print([x for x in range(10) if x % 3 == 0])", "[0, 3, 6, 9]", ["[0, 3, 6, 9]", "[3, 6, 9]", "[0, 1, 2]", "[1, 4, 7]"], 0, "The `if` keeps only multiples of 3, including 0."),
          out("ci-3", 2, "What does this print?", "for i, ch in enumerate('ab', start=1):\n    print(i, ch)", "1 a 2 b", ["1 a, 2 b", "0 a, 1 b", "a 1, b 2", "1 ab"], 0, "`enumerate(..., start=1)` numbers the items from 1."),
          out("ci-4", 2, "What does this print?", "print(list(zip([1, 2, 3], 'ab')))", "[(1, 'a'), (2, 'b')]", ["[(1, 'a'), (2, 'b')]", "[(1, 'a'), (2, 'b'), (3, None)]", "[1, 'a', 2, 'b']", "An error"], 0, "`zip` stops at the shortest input, so 3 is dropped."),
          out("ci-5", 3, "What does this print?", "words = ['pear', 'fig', 'apple']\nprint(sorted(words, key=len))", "['fig', 'pear', 'apple']", ["['fig', 'pear', 'apple']", "['apple', 'fig', 'pear']", "['pear', 'fig', 'apple']", "['apple', 'pear', 'fig']"], 0, "Sorting by length: fig (3), pear (4), apple (5)."),
          { id: "ci-6", type: "short", level: 2, q: "Which built-in pairs up the items of two iterables?", answers: ["zip"], why: "`zip(a, b)` yields tuples of corresponding items." }
        ]
      },
      {
        id: "errors-files", stage: "s3", title: "Errors and files", summary: "try/except/finally, raising errors and reading files safely.", prereqs: ["functions", "dicts-sets"], minutes: 15,
        lesson: lesson(
          "Real programs meet missing files, bad input and network failures. Handling errors deliberately is what separates scripts from software.",
          [
            "`try: ... except SomeError: ...` runs the fallback only if that error type occurs. Catch **specific** exceptions (`ValueError`, `KeyError`, `FileNotFoundError`). A bare `except:` hides bugs. `finally:` always runs, for cleanup. `raise ValueError('message')` signals an error yourself.",
            "Read files with a **context manager**: `with open(path, encoding='utf-8') as f:` closes the file automatically, even when an error happens inside.",
            "Read the exception name in a traceback from the **bottom up**: the last line says what went wrong; the lines above show the path of calls that led there."
          ],
          { title: "Parsing user input defensively", body: "```python\ndef parse_age(text):\n    try:\n        age = int(text)\n    except ValueError:\n        raise ValueError(f'not a number: {text!r}')\n    if age < 0:\n        raise ValueError('age cannot be negative')\n    return age\n```\nThe function either returns a valid age or raises a clear error, so callers can decide what to do." },
          ["`except Exception:` or a bare `except:` that silently swallows problems.", "Opening files without `with` and forgetting to close them."],
          "Catch specific errors, clean up with `with` or `finally`, and raise clear errors yourself."
        ),
        items: [
          out("ef-1", 1, "What does this print?", "try:\n    int('abc')\nexcept ValueError:\n    print('bad')", "bad", ["bad", "abc", "ValueError", "Nothing"], 0, "`int('abc')` raises `ValueError`, which the `except` clause catches."),
          out("ef-2", 2, "What does this print?", "try:\n    print('a')\nfinally:\n    print('b')", "a b", ["a, b", "b, a", "a", "b"], 0, "`finally` runs after the `try` block whether or not an error occurred."),
          { id: "ef-3", type: "mcq", level: 2, q: "Which is the safest way to read a text file?", choices: ["with open('data.txt', encoding='utf-8') as f:\n    text = f.read()", "f = open('data.txt'); text = f.read()  (and hope to close it later)", "text = import('data.txt')", "text = read('data.txt')"], answer: 0, why: "The `with` statement guarantees the file is closed even if reading raises an error." },
          { id: "ef-4", type: "mcq", level: 3, q: "Which exception handler is poor practice?", choices: ["A bare `except:` that silently passes", "`except ValueError:`", "`except (KeyError, IndexError):`", "`except FileNotFoundError as e:`"], answer: 0, why: "A bare `except:` also catches `KeyboardInterrupt` and hides real bugs. Catch the specific errors you expect." },
          out("ef-5", 2, "Which exception does this raise?", "d = {}\ntry:\n    d['x']\nexcept Exception as e:\n    print(type(e).__name__)", "KeyError", ["KeyError", "IndexError", "ValueError", "NameError"], 0, "A missing dictionary key raises `KeyError`. A missing list index raises `IndexError`."),
          { id: "ef-6", type: "short", level: 2, q: "Which keyword signals an error yourself?\n\n`____ ValueError('bad input')`", answers: ["raise"], why: "`raise` throws an exception that propagates up until something handles it." }
        ]
      },
      {
        id: "classes-basics", stage: "s3", title: "Classes and objects", summary: "Bundle data and behaviour: __init__, methods, inheritance.", prereqs: ["functions", "dicts-sets"], minutes: 20,
        lesson: lesson(
          "Classes let you model things with state and behaviour, and are everywhere in the libraries you'll use.",
          [
            "A **class** is a blueprint; an **instance** is one object made from it. `__init__(self, ...)` initialises a new instance, and `self` is the instance itself, so `self.name = name` stores data on it. Methods are functions defined in the class that take `self` first.",
            "**Class attributes** (defined in the class body) are shared by all instances; **instance attributes** (set on `self`) belong to one object.",
            "**Inheritance:** `class B(A)` gets `A`'s behaviour; `super()` calls the parent's version. Prefer simple classes: reach for one when you have data that travels together with the functions that act on it."
          ],
          { title: "A tiny class", body: "```python\nclass Account:\n    def __init__(self, owner, balance=0):\n        self.owner = owner\n        self.balance = balance\n\n    def deposit(self, amount):\n        if amount <= 0:\n            raise ValueError('amount must be positive')\n        self.balance += amount\n\nacct = Account('Asha')\nacct.deposit(50)\nprint(acct.balance)   # 50\n```" },
          ["Forgetting `self` as the first parameter of a method.", "Building deep inheritance trees when a simple function or composition would do."],
          "A class bundles state (`self.x`) with behaviour (methods); `__init__` sets it up."
        ),
        items: [
          { id: "cb-1", type: "mcq", level: 1, q: "In a method definition `def speak(self):`, what does `self` refer to?", choices: ["The instance the method is called on", "The class itself", "The module", "The parent class"], answer: 0, why: "When you call `dog.speak()`, Python passes `dog` as the first argument." },
          out("cb-2", 2, "What does this print?", "class Dog:\n    def __init__(self, name):\n        self.name = name\n\n    def speak(self):\n        return self.name + ' says woof'\n\nprint(Dog('Rex').speak())", "Rex says woof", ["Rex says woof", "Dog says woof", "name says woof", "An error"], 0, "`__init__` stores 'Rex' on the instance, and `speak` reads it back via `self.name`."),
          out("cb-3", 2, "What does this print?", "class C:\n    count = 0\n    def __init__(self):\n        C.count += 1\n\nC()\nC()\nprint(C.count)", "2", ["2", "0", "1", "An error"], 0, "`count` is a class attribute shared by all instances; each `C()` increments it."),
          out("cb-4", 3, "What does this print?", "class A:\n    def hi(self):\n        return 'A'\n\nclass B(A):\n    def hi(self):\n        return 'B' + super().hi()\n\nprint(B().hi())", "BA", ["BA", "B", "AB", "A"], 0, "`B.hi` returns 'B' followed by the parent's result, `super().hi()`, which is 'A'."),
          { id: "cb-5", type: "short", level: 1, q: "Complete the name of the special method that initialises a new instance:\n\n`def ____(self, name):`", answers: ["__init__", "init"], why: "`__init__` runs automatically when you create an instance, e.g. `Dog('Rex')`." },
          { id: "cb-6", type: "explain", level: 3, q: "When would you use a class instead of a plain dict or a function? Give one concrete example.", model: "Use a class when data and the operations that act on it belong together and you need several independent instances with their own state, such as a BankAccount with a balance and deposit/withdraw methods that enforce rules. A dict is fine for simple records, and a function for a stateless calculation.", checklist: ["Data and behaviour belong together", "Multiple instances with their own state (or invariants to enforce)", "Gives a concrete example"], why: "Choose the simplest structure that fits. A class is for state plus behaviour." }
        ]
      },
      {
        id: "testing-debugging", stage: "s4", title: "Testing and debugging", summary: "Read tracebacks, debug methodically and write automated tests.", prereqs: ["errors-files", "classes-basics"], minutes: 20,
        lesson: lesson(
          "Professionals aren't people who never write bugs. They find and prevent them quickly.",
          [
            "**Debugging method:** reproduce the failure with the **smallest input** you can, read the traceback **from the bottom**, compare actual vs expected values (with `print`, `repr` or a debugger such as `breakpoint()`), form one hypothesis, change one thing, and re-test.",
            "An **assert** checks a belief: `assert total >= 0, 'total went negative'` raises `AssertionError` if false. A **unit test** calls a small piece of code with known inputs and asserts the expected result. With **pytest**, a test is any function named `test_...` in a file named `test_*.py`, and a plain `assert` is enough.",
            "**Test-first (red, green, refactor):** write a failing test, make it pass in the simplest way, then clean up while the tests stay green. Tests make refactoring safe and document intended behaviour."
          ],
          { title: "A first test", body: "```python\n# stats.py\ndef average(xs):\n    return sum(xs) / len(xs)\n\n# test_stats.py\nfrom stats import average\n\ndef test_average_of_three():\n    assert average([1, 2, 3]) == 2\n\ndef test_average_of_empty_list_raises():\n    import pytest\n    with pytest.raises(ZeroDivisionError):\n        average([])\n```\nThe second test pins down what happens on bad input, which prompts the question: should `average([])` raise a clearer error?" },
          ["Changing several things at once while debugging, so you don't know which change mattered.", "Tests that only check the happy path."],
          "Reproduce small, read tracebacks from the bottom, change one thing at a time, and let tests guard your fixes."
        ),
        items: [
          out("td-1", 1, "What happens when this runs?", "try:\n    assert 1 + 1 == 3\nexcept AssertionError:\n    print('AssertionError')", "AssertionError", ["It raises an AssertionError", "It prints 3", "Nothing; asserts are ignored", "A SyntaxError"], 0, "`assert` raises `AssertionError` when its condition is false."),
          { id: "td-2", type: "mcq", level: 2, q: "How should you read a Python traceback?", choices: ["From the bottom: the last line names the error, and the lines above show the chain of calls", "Only the first line", "Ignore it and re-run", "Only the file names"], answer: 0, why: "The most recent call and the actual exception are at the bottom, so start there and work upward." },
          { id: "td-3", type: "mcq", level: 2, q: "Which describes a good unit test?", choices: ["It checks one behaviour with known inputs and an exact expected result", "It runs the whole application and eyeballs the output", "It prints values for a human to judge", "It depends on the current date and the network"], answer: 0, why: "Good unit tests are small, fast, deterministic and specific about what they expect." },
          { id: "td-4", type: "short", level: 2, q: "pytest discovers test functions whose names start with ____.", answers: ["test_", "test"], why: "Name functions `test_something` in files named `test_*.py` and pytest will find and run them." },
          { id: "td-5", type: "mcq", level: 3, q: "A function returns the wrong value for some inputs. What is the best first step?", choices: ["Reproduce it with the smallest failing input and compare actual against expected values", "Rewrite the whole function", "Change several things at once and see what happens", "Ignore it until a user reports it"], answer: 0, why: "A minimal reproduction narrows the search and becomes the first test for the fix." },
          { id: "td-6", type: "explain", level: 3, q: "Explain test-first development (red, green, refactor) in your own words, and one benefit.", model: "Red: write a test for the behaviour you want and watch it fail. Green: write the simplest code that makes it pass. Refactor: clean up the code while the tests keep passing. A key benefit is that the tests give you confidence to change code safely and document what the code should do.", checklist: ["Write a failing test first", "Make it pass with the simplest code, then clean up", "Names a benefit such as safe refactoring or documentation"], why: "The loop keeps changes small and verified." }
        ]
      }
    ],
    projects: [
      {
        id: "proj-wordfreq", stage: "s2", title: "Word-frequency counter",
        brief: "Write a program that reads a block of text (a paragraph pasted into a string, or any `.txt` file), lowercases it, strips punctuation, and prints the **five most common words** with their counts.\n\nStructure it with at least two functions, for example `clean(text)` and `count_words(words)`.",
        deliverable: "A `.py` file and a sample run, plus one sentence on what you'd change to ignore common words like 'the'.",
        requires: ["dicts-sets", "functions"],
        rubric: ["Uses a dict (or Counter) to count words", "Lowercases and removes punctuation before counting", "At least two functions, each doing one job", "Prints the top five in descending order of count", "You predicted the output on a small sample before running it"]
      },
      {
        id: "proj-cli", stage: "s4", title: "Capstone: a tested command-line tool",
        brief: "Build a small command-line tool that is genuinely useful to you, for example an **expense tracker** that reads a CSV file, adds entries, and prints totals per category.\n\nIt must: read and write a file with `with`, use at least one **class** or well-separated functions, handle bad input with **specific exceptions** and clear messages, and include **at least five automated tests** (pytest or unittest), including edge cases.",
        deliverable: "The source, the tests (all passing), a short README with example usage, and a note on one bug the tests caught.",
        requires: ["errors-files", "classes-basics", "testing-debugging"],
        rubric: ["Reads and writes a file using a context manager", "Separates logic from input/output so the logic can be tested", "Catches specific exceptions with helpful messages (no bare except)", "At least five passing tests including edge cases such as empty and invalid input", "README shows how to run it and the tests", "You can explain what every function does"]
      }
    ],
    sources: [
      { title: "The Python Tutorial", author: "Python Software Foundation (docs.python.org)" },
      { title: "Python Crash Course (3rd edition)", author: "Eric Matthes, No Starch Press", year: 2023 },
      { title: "Automate the Boring Stuff with Python (2nd edition)", author: "Al Sweigart, No Starch Press", year: 2019 },
      { title: "Fluent Python (2nd edition)", author: "Luciano Ramalho, O'Reilly", year: 2022 },
      { title: "PEP 8: Style Guide for Python Code", author: "G. van Rossum, B. Warsaw, A. Coghlan" },
      { title: "Test-Driven Development: By Example", author: "Kent Beck", year: 2002 }
    ]
  });
})(typeof window !== "undefined" ? window : globalThis);
