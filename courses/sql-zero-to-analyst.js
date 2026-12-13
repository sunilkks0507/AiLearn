(function (G) {
  const A = (G.AiLearn = G.AiLearn || {});
  const lesson = (why, explain, example, pitfalls, keyIdea) => ({ why, explain, example, pitfalls, keyIdea });
  (A.courses = A.courses || []).push({
    id: "sql-zero-to-analyst",
    title: "SQL: From Zero to Analyst",
    tagline: "Ask a database real business questions, from your first SELECT to window functions and query design.",
    domain: "technical",
    outcome: "answer multi-table business questions with joins, grouping, CTEs and window functions, and explain why a query is slow or wrong.",
    reference: "### Practice dataset (used in every question)\n\n**customers**\n\n| id | name | city | signup_date |\n|---|---|---|---|\n| 1 | Asha | Pune | 2024-01-15 |\n| 2 | Ben | Delhi | 2024-02-20 |\n| 3 | Chitra | Pune | 2024-03-05 |\n| 4 | Dev | Mumbai | 2024-03-18 |\n| 5 | Esha | NULL | 2024-04-02 |\n\n**orders** (`customer_id` refers to `customers.id`)\n\n| id | customer_id | order_date | total |\n|---|---|---|---|\n| 101 | 1 | 2024-05-01 | 250 |\n| 102 | 1 | 2024-05-09 | 100 |\n| 103 | 2 | 2024-05-10 | 400 |\n| 104 | 3 | 2024-06-01 | 150 |\n| 105 | 3 | 2024-06-15 | 50 |\n| 106 | 3 | 2024-06-20 | 300 |\n\nDev and Esha have never ordered. Esha's city is unknown (`NULL`). Dialect: standard SQL; where PostgreSQL, MySQL, SQLite or SQL Server differ, the lesson says so.",
    stages: [
      { id: "s1", title: "Read data", level: "Novice", outcome: "Retrieve, filter and sort rows from one table." },
      { id: "s2", title: "Summarise data", level: "Advanced beginner", outcome: "Handle missing values and summarise data with aggregates and groups." },
      { id: "s3", title: "Combine data", level: "Competent", outcome: "Join tables, find what is missing, and structure multi-step queries." },
      { id: "s4", title: "Analyse like a professional", level: "Proficient", outcome: "Use window functions and reason about how queries run and perform." }
    ],
    skills: [
      {
        id: "relational-basics", stage: "s1", title: "Tables, keys and relationships", summary: "Rows, columns, primary keys, foreign keys and why data lives in several tables.", prereqs: [], minutes: 10,
        lesson: lesson(
          "Every query makes sense only once you can picture how the data is organised.",
          [
            "A relational database stores data in **tables**. Each **row** is one record (one customer, one order) and each **column** is one attribute with a fixed type (name, total, date).",
            "A **primary key** is a column whose value uniquely identifies each row, such as `customers.id`. A **foreign key** is a column that points to another table's primary key: `orders.customer_id` says which customer placed the order.",
            "The relationship is **one-to-many**: one customer can have many orders, but each order belongs to one customer. Keeping customers and orders in separate tables avoids repeating customer details on every order, so a change (a new city) is made in exactly one place.",
            "SQL is **declarative**: you describe the result you want, and the database decides how to compute it."
          ],
          { title: "Reading the dataset", body: "Look at the reference tables. Order **103** has `customer_id = 2`.\n\n1. Find id 2 in `customers`: that is **Ben**.\n2. So Ben placed order 103 for 400.\n\nThat hop from a foreign key to a primary key is exactly what a *join* automates later in the course." },
          ["Thinking a foreign key must be unique. Many orders share the same customer_id.", "Storing a customer's name in every order row. It duplicates data and invites inconsistent updates."],
          "Primary keys identify rows, foreign keys link them, and SQL describes the answer rather than the steps."
        ),
        items: [
          { id: "rb-1", type: "mcq", level: 1, q: "In a table, what is a **row**?", choices: ["A type of column", "One record, such as a single customer", "The name of the table", "A link between two tables"], answer: 1, why: "Rows are records; columns are attributes shared by every record." },
          { id: "rb-2", type: "mcq", level: 1, q: "In the practice dataset, which column of `orders` is a foreign key?", choices: ["id", "customer_id", "order_date", "total"], answer: 1, why: "`customer_id` refers to `customers.id`. The order's own `id` is its primary key." },
          { id: "rb-3", type: "short", level: 1, q: "A column (or set of columns) that uniquely identifies each row is the ____ key.", answers: ["primary", "primary key"], why: "The primary key guarantees that each row can be identified unambiguously." },
          { id: "rb-4", type: "mcq", level: 2, q: "What is the relationship between `customers` and `orders`?", choices: ["One customer can have many orders", "One order can have many customers", "One-to-one only", "Many-to-many"], answer: 0, why: "Each order has one `customer_id`, but a customer's id can appear on many orders: one-to-many." },
          { id: "rb-5", type: "explain", level: 3, q: "Why does `orders` store a `customer_id` instead of the customer's name and city?", model: "Customer details live once in `customers`, so there is no duplication and a change (such as a new city) is made in one place. The customer_id links each order to the customer's primary key, and a join recombines the data when needed.", checklist: ["Avoids duplicating customer data", "Single place to update, so no inconsistencies", "Links rows through the customer's primary key"], why: "This is the core idea of normalisation: store each fact once and link records by key." },
          { id: "rb-6", type: "mcq", level: 2, q: "What does it mean that SQL is *declarative*?", choices: ["You describe the result you want and the database decides how to get it", "You write loops that process rows one by one", "It can only describe spreadsheets", "It is a markup language"], answer: 0, why: "You say *what* (rows matching a condition), not *how* (which index, which loop). The optimiser chooses the plan." }
        ]
      },
      {
        id: "select-from", stage: "s1", title: "SELECT and FROM", summary: "Choose columns, rename them and compute new ones.", prereqs: ["relational-basics"], minutes: 10,
        lesson: lesson(
          "SELECT is the front door to every query you will ever write.",
          [
            "The basic shape is `SELECT columns FROM table;`. List the columns you want, separated by commas, or use `*` for all of them.",
            "You can compute new values in the select list, such as `total * 2`, and rename any column or expression with `AS`: `SELECT total * 2 AS doubled FROM orders;`.",
            "Keywords like SELECT are not case-sensitive, but **text values use single quotes** (`'Pune'`). Double quotes are for identifiers such as column names."
          ],
          { title: "Your first queries", body: "```sql\nSELECT name, city FROM customers;\n```\nReturns two columns and five rows (Esha's city is `NULL`).\n\n```sql\nSELECT id, total * 2 AS doubled FROM orders;\n```\nThe first row is `101 | 500`, because 250 × 2 = 500, and the second column is named `doubled`." },
          ["Using `SELECT *` out of habit. Name the columns you need.", "Double-quoting text values. In standard SQL that means *identifier*, not string."],
          "SELECT picks columns, FROM picks the table, AS renames, and text goes in single quotes."
        ),
        items: [
          { id: "sf-1", type: "mcq", level: 1, q: "Which query returns only the `name` column from `customers`?", choices: ["SELECT name FROM customers;", "SELECT customers FROM name;", "GET name FROM customers;", "SELECT FROM customers name;"], answer: 0, why: "SELECT lists columns, FROM names the table." },
          { id: "sf-2", type: "short", level: 1, q: "Which keyword renames an output column?\n\n`SELECT total ____ order_total FROM orders;`", answers: ["as"], why: "`AS` gives a column or expression an alias." },
          { id: "sf-3", type: "mcq", level: 2, q: "How many columns does `SELECT * FROM customers;` return?", choices: ["1", "4", "5", "6"], answer: 1, why: "`*` expands to all columns: id, name, city and signup_date, so four. (There are five *rows*.)" },
          { id: "sf-4", type: "mcq", level: 2, q: "`SELECT id, total * 2 AS doubled FROM orders;` Its first row (order 101) is:", choices: ["101 | 500", "101 | 250", "500 | 101", "101 | 200"], answer: 0, why: "Order 101 has total 250, doubled to 500; the aliased column comes second." },
          { id: "sf-5", type: "mcq", level: 2, q: "How do you write the text value Pune in standard SQL?", choices: ["'Pune'", "\"Pune\"", "Pune", "`Pune`"], answer: 0, why: "Single quotes delimit strings. Double quotes delimit identifiers (and MySQL backticks are a MySQL-specific identifier quote)." },
          { id: "sf-6", type: "explain", level: 3, q: "Why is `SELECT *` handy for exploring but risky in production queries?", model: "It returns every column, including ones not needed, so more data is read and transferred, and covering indexes cannot be used. If the table's columns change, the application may break or expose new columns unexpectedly. Naming columns explicitly is clearer and more robust.", checklist: ["Returns unneeded columns and more data", "Breaks or changes when the schema changes", "Prefer naming the columns you need"], why: "Explicit column lists make queries stable, readable and cheaper." }
        ]
      },
      {
        id: "where-filter", stage: "s1", title: "Filtering with WHERE", summary: "Comparison operators, AND/OR, IN, BETWEEN and LIKE.", prereqs: ["select-from"], minutes: 15,
        lesson: lesson(
          "Most real questions are about *some* rows, not all of them.",
          [
            "`WHERE` keeps only the rows for which a condition is true. Comparisons use `=`, `<>` (not equal), `<`, `>`, `<=` and `>=`. Combine conditions with `AND`, `OR` and `NOT`.",
            "**AND binds tighter than OR.** `a OR b AND c` means `a OR (b AND c)`. Use parentheses to make your intent explicit.",
            "Handy shortcuts: `x IN ('a','b')` for membership, `x BETWEEN 1 AND 5` (**inclusive** at both ends), and `LIKE` for patterns, where `%` matches any run of characters and `_` matches exactly one."
          ],
          { title: "Combining conditions", body: "```sql\nSELECT name FROM customers\nWHERE city = 'Pune' AND signup_date >= '2024-03-01';\n```\n1. Pune customers: Asha (January) and Chitra (March).\n2. Signed up on or after 1 March: only Chitra.\n3. Result: **Chitra**." },
          ["Writing `a OR b AND c` and expecting left-to-right evaluation.", "Forgetting that BETWEEN includes both boundary values."],
          "WHERE filters rows; AND beats OR; BETWEEN is inclusive; % and _ are LIKE wildcards."
        ),
        items: [
          { id: "wf-1", type: "mcq", level: 1, q: "Which names does `SELECT name FROM customers WHERE city = 'Pune';` return?", choices: ["Asha, Chitra", "Asha, Ben, Chitra", "Ben, Dev", "Chitra only"], answer: 0, why: "Only Asha and Chitra have city = 'Pune'." },
          { id: "wf-2", type: "mcq", level: 2, q: "Which order ids does `SELECT id FROM orders WHERE total BETWEEN 100 AND 250;` return?", choices: ["101, 102, 104", "101, 104", "102, 104", "101, 102, 103, 104"], answer: 0, why: "BETWEEN is inclusive: 250 (101), 100 (102) and 150 (104) qualify. 400, 50 and 300 do not." },
          { id: "wf-3", type: "mcq", level: 2, q: "Which names match `LIKE '_sha'`?", choices: ["Asha and Esha", "Asha only", "Esha only", "None"], answer: 0, why: "`_` stands for exactly one character, so both Asha and Esha match: one letter followed by 'sha'." },
          { id: "wf-4", type: "short", level: 1, q: "Which operator tests membership in a list?\n\n`WHERE city ____ ('Pune', 'Delhi')`", answers: ["in"], why: "`IN` is shorthand for several OR comparisons." },
          { id: "wf-5", type: "mcq", level: 3, q: "`WHERE city = 'Pune' OR city = 'Delhi' AND signup_date > '2024-02-28'` returns which names?", choices: ["Asha, Chitra", "Asha, Ben, Chitra", "Chitra only", "Ben only"], answer: 0, why: "AND binds first: `city='Pune' OR (city='Delhi' AND signup_date > '2024-02-28')`. Both Pune customers match. Ben is in Delhi but signed up on 2024-02-20, before the cut-off." },
          { id: "wf-6", type: "mcq", level: 2, q: "How many orders satisfy `WHERE total >= 100 AND total < 300`?", choices: ["2", "3", "4", "5"], answer: 1, why: "250, 100 and 150 qualify. 300 fails `< 300`, 400 and 50 are outside." }
        ]
      },
      {
        id: "sort-limit-distinct", stage: "s1", title: "ORDER BY, LIMIT and DISTINCT", summary: "Sort results, take the top rows, remove duplicates.", prereqs: ["select-from"], minutes: 10,
        lesson: lesson(
          "Raw rows come back in no promised order. Sorting and limiting turn them into answers like 'top 3'.",
          [
            "`ORDER BY column [ASC|DESC]` sorts the result. Use several keys: `ORDER BY customer_id ASC, total DESC` sorts by customer, then by total within each customer. **Without ORDER BY, row order is not guaranteed.**",
            "`LIMIT n` returns at most n rows (PostgreSQL, MySQL, SQLite). SQL Server uses `SELECT TOP n`; the standard form is `FETCH FIRST n ROWS ONLY`. `LIMIT` without `ORDER BY` gives an arbitrary n rows.",
            "`SELECT DISTINCT` removes duplicate rows from the result. For DISTINCT, `NULL` counts as one value."
          ],
          { title: "The biggest order", body: "```sql\nSELECT id, total FROM orders\nORDER BY total DESC\nLIMIT 1;\n```\n1. Sort descending: 400, 300, 250, 150, 100, 50.\n2. Keep one row.\n3. Result: **103 | 400**." },
          ["Using LIMIT without ORDER BY and treating the result as meaningful.", "Assuming rows come back in insertion order."],
          "No ORDER BY, no promised order. Sort first, then limit."
        ),
        items: [
          { id: "sl-1", type: "mcq", level: 1, q: "Which query returns the three largest orders?", choices: ["SELECT * FROM orders ORDER BY total DESC LIMIT 3;", "SELECT * FROM orders ORDER BY total LIMIT 3;", "SELECT TOP total FROM orders;", "SELECT * FROM orders LIMIT 3 DESC;"], answer: 0, why: "Sort descending first so the biggest are on top, then limit. The second returns the three *smallest*." },
          { id: "sl-2", type: "mcq", level: 2, q: "How many rows does `SELECT DISTINCT city FROM customers;` return?", choices: ["3", "4", "5", "2"], answer: 1, why: "Pune, Delhi, Mumbai and one NULL: DISTINCT treats NULL as a single value, so four rows." },
          { id: "sl-3", type: "mcq", level: 2, q: "`SELECT id FROM orders ORDER BY total DESC LIMIT 1;` returns:", choices: ["103", "101", "106", "105"], answer: 0, why: "Order 103 has the largest total, 400." },
          { id: "sl-4", type: "short", level: 1, q: "Which keyword sorts results?\n\n`SELECT * FROM orders ____ BY total;`", answers: ["order"], why: "`ORDER BY` sorts; the default direction is ascending." },
          { id: "sl-5", type: "mcq", level: 2, q: "Without ORDER BY, can you rely on rows coming back in the same order every time?", choices: ["Yes, always in insertion order", "No, the order is not guaranteed", "Yes, always by primary key", "Only for small tables"], answer: 1, why: "SQL defines tables as unordered sets. Any order you see without ORDER BY is incidental." },
          { id: "sl-6", type: "mcq", level: 3, q: "What does `ORDER BY customer_id ASC, total DESC` mean?", choices: ["Sort by customer_id ascending; ties broken by total descending", "Sort by total first, then customer_id", "Random order", "Both columns descending"], answer: 0, why: "The first key is the main sort; later keys only break ties." }
        ]
      },
      {
        id: "nulls-case", stage: "s2", title: "NULL, COALESCE and CASE", summary: "Three-valued logic, missing data and conditional columns.", prereqs: ["where-filter"], minutes: 15,
        lesson: lesson(
          "NULL is behind more wrong query results than any other single feature.",
          [
            "`NULL` means **unknown or missing**, not zero and not an empty string. Any comparison with NULL, including `NULL = NULL` and `city <> 'Pune'` when city is NULL, evaluates to **unknown**, and `WHERE` keeps only rows where the condition is **true**. So those rows silently disappear.",
            "Test for NULL with `IS NULL` / `IS NOT NULL`. Replace NULL with a default using `COALESCE(city, 'Unknown')`, which returns its first non-NULL argument.",
            "`CASE WHEN condition THEN value ... ELSE value END` creates conditional columns. WHEN branches are checked **in order and the first match wins**."
          ],
          { title: "The vanishing customer", body: "```sql\nSELECT name FROM customers WHERE city <> 'Pune';\n```\n- Ben (Delhi) and Dev (Mumbai) qualify.\n- Asha and Chitra are Pune, so they fail.\n- **Esha's city is NULL**, `NULL <> 'Pune'` is unknown, so she is dropped too.\n\nResult: Ben, Dev. To include Esha: `WHERE city <> 'Pune' OR city IS NULL`." },
          ["Writing `= NULL`. It never matches anything. Use IS NULL.", "Ordering CASE branches so that a broad condition shadows a narrower one."],
          "NULL is unknown, comparisons with it are never true, and CASE takes the first branch that matches."
        ),
        items: [
          { id: "nc-1", type: "mcq", level: 1, q: "What does `SELECT name FROM customers WHERE city <> 'Pune';` return?", choices: ["Ben, Dev", "Ben, Dev, Esha", "Asha, Chitra", "All five"], answer: 0, why: "Esha's city is NULL, so `city <> 'Pune'` is unknown, not true, and she is filtered out." },
          { id: "nc-2", type: "short", level: 1, q: "To find customers whose city is missing, write `WHERE city ____ NULL` (two letters).", answers: ["is"], why: "`IS NULL` is the only correct test. `= NULL` never matches." },
          { id: "nc-3", type: "mcq", level: 2, q: "`SELECT COALESCE(city, 'Unknown') FROM customers WHERE id = 5;` returns:", choices: ["Unknown", "NULL", "an empty string", "an error"], answer: 0, why: "Esha's city is NULL, so COALESCE returns its next argument." },
          { id: "nc-4", type: "mcq", level: 2, q: "What is the value of `NULL = NULL` in SQL?", choices: ["TRUE", "FALSE", "Unknown (not true)", "0"], answer: 2, why: "Two unknowns are not known to be equal. That is why `IS NULL` exists." },
          { id: "nc-5", type: "mcq", level: 3, q: "`CASE WHEN total >= 100 THEN 'medium' WHEN total >= 300 THEN 'big' ELSE 'small' END`: what does order 106 (total 300) get?", choices: ["big", "medium", "small", "NULL"], answer: 1, why: "The first matching WHEN wins. 300 >= 100 matches first, so 'big' can never be reached. Put the narrower condition first." },
          { id: "nc-6", type: "explain", level: 3, q: "Explain why `WHERE city <> 'Pune'` silently drops customers whose city is NULL, and how to include them.", model: "NULL means unknown, so `NULL <> 'Pune'` evaluates to unknown rather than true. WHERE keeps only rows where the condition is true, so those rows are removed. Include them with `OR city IS NULL`, or compare `COALESCE(city, '') <> 'Pune'`.", checklist: ["A comparison with NULL yields unknown, not true", "WHERE keeps only rows that are true", "Fix with IS NULL or COALESCE"], why: "Three-valued logic (true, false, unknown) is the root of most NULL surprises." }
        ]
      },
      {
        id: "aggregates", stage: "s2", title: "Aggregate functions", summary: "COUNT, SUM, AVG, MIN, MAX and how they treat NULL.", prereqs: ["where-filter"], minutes: 12,
        lesson: lesson(
          "Analysts rarely want rows, they want numbers: how many, how much, how big.",
          [
            "Aggregate functions collapse many rows into one value: `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`. Without GROUP BY, the whole table (after WHERE) is a single group, so you get one row.",
            "**Aggregates ignore NULLs**, with one exception: `COUNT(*)` counts rows, while `COUNT(column)` counts non-NULL values and `COUNT(DISTINCT column)` counts distinct non-NULL values.",
            "`AVG(x)` is `SUM(x)` divided by the number of **non-NULL** x, so NULLs do not drag the average down. They are simply left out."
          ],
          { title: "Counting three ways", body: "```sql\nSELECT COUNT(*), COUNT(city), COUNT(DISTINCT city) FROM customers;\n```\n- `COUNT(*)`: 5 rows.\n- `COUNT(city)`: 4, because Esha's city is NULL.\n- `COUNT(DISTINCT city)`: 3 (Pune, Delhi, Mumbai).\n\nResult row: **5 | 4 | 3**." },
          ["Using `COUNT(column)` when you mean to count rows.", "Forgetting that integer averages may truncate in some databases. Cast if you need decimals."],
          "COUNT(*) counts rows; every other aggregate skips NULLs."
        ),
        items: [
          { id: "ag-1", type: "mcq", level: 1, q: "`SELECT COUNT(*) FROM customers;` returns:", choices: ["4", "5", "1", "NULL"], answer: 1, why: "COUNT(*) counts rows regardless of NULLs: five customers." },
          { id: "ag-2", type: "mcq", level: 2, q: "`SELECT COUNT(city) FROM customers;` returns:", choices: ["5", "4", "3", "1"], answer: 1, why: "COUNT(column) skips NULLs. Esha's city is NULL, leaving four." },
          { id: "ag-3", type: "mcq", level: 2, q: "`SELECT COUNT(DISTINCT city) FROM customers;` returns:", choices: ["3", "4", "5", "2"], answer: 0, why: "Pune, Delhi and Mumbai. NULL is not counted, and Pune counts once." },
          { id: "ag-4", type: "mcq", level: 2, q: "`SELECT SUM(total) FROM orders;` returns:", choices: ["1250", "1150", "1350", "6"], answer: 0, why: "250 + 100 + 400 + 150 + 50 + 300 = 1250." },
          { id: "ag-5", type: "mcq", level: 2, q: "`SELECT AVG(total) FROM orders;` is approximately:", choices: ["208.3", "250.0", "175.0", "300.0"], answer: 0, why: "1250 divided by 6 orders is 208.33." },
          { id: "ag-6", type: "short", level: 1, q: "To count every row regardless of NULLs: `SELECT COUNT(____) FROM customers;`", answers: ["*"], why: "`COUNT(*)` counts rows; `COUNT(col)` counts non-NULL values." },
          { id: "ag-7", type: "mcq", level: 2, q: "`SELECT MAX(total) - MIN(total) FROM orders;` returns:", choices: ["350", "450", "400", "300"], answer: 0, why: "Largest total 400 minus smallest 50 is 350." }
        ]
      },
      {
        id: "group-by-having", stage: "s2", title: "GROUP BY and HAVING", summary: "Summarise per category and filter the summaries.", prereqs: ["aggregates"], minutes: 15,
        lesson: lesson(
          "'Per customer', 'per month', 'per city' is the heart of analysis, and the heart of GROUP BY.",
          [
            "`GROUP BY` splits rows into groups that share the same value(s), then each aggregate is computed **per group**. Every selected column must be either in the GROUP BY or inside an aggregate function.",
            "**WHERE filters rows before grouping; HAVING filters groups after aggregation.** Use WHERE for row-level conditions (cheaper, because fewer rows are grouped) and HAVING for conditions on aggregates like `COUNT(*) >= 2`."
          ],
          { title: "Spend per customer", body: "```sql\nSELECT customer_id, COUNT(*) AS n, SUM(total) AS spend\nFROM orders\nGROUP BY customer_id;\n```\n| customer_id | n | spend |\n|---|---|---|\n| 1 | 2 | 350 |\n| 2 | 1 | 400 |\n| 3 | 3 | 500 |\n\nAdd `HAVING SUM(total) > 380` and only customers 2 and 3 remain." },
          ["Selecting a non-grouped, non-aggregated column. Standard SQL rejects it and some databases return an arbitrary value.", "Putting row-level conditions in HAVING. They work but are slower and unclear."],
          "WHERE filters rows, then GROUP BY groups, then HAVING filters the groups."
        ),
        items: [
          { id: "gb-1", type: "mcq", level: 1, q: "Which clause filters *groups* after aggregation?", choices: ["WHERE", "HAVING", "ORDER BY", "LIMIT"], answer: 1, why: "HAVING sees aggregate results; WHERE runs earlier, on individual rows." },
          { id: "gb-2", type: "mcq", level: 2, q: "How many rows does `SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id;` return?", choices: ["3", "6", "1", "2"], answer: 0, why: "One row per distinct customer_id: 1, 2 and 3." },
          { id: "gb-3", type: "mcq", level: 2, q: "Which customer_ids does `... GROUP BY customer_id HAVING COUNT(*) >= 2` return?", choices: ["1 and 3", "1 only", "3 only", "1, 2 and 3"], answer: 0, why: "Customer 1 has 2 orders, customer 3 has 3, customer 2 has only 1." },
          { id: "gb-4", type: "mcq", level: 2, q: "`SELECT customer_id, SUM(total) FROM orders GROUP BY customer_id HAVING SUM(total) > 380;` returns:", choices: ["Customer 2 (400) and customer 3 (500)", "Customer 3 only", "Customers 1, 2 and 3", "Customer 2 only"], answer: 0, why: "Sums are 350, 400 and 500. Customer 1's 350 does not exceed 380." },
          { id: "gb-5", type: "mcq", level: 3, q: "Which query is invalid in standard SQL?", choices: ["SELECT customer_id, total FROM orders GROUP BY customer_id;", "SELECT customer_id, SUM(total) FROM orders GROUP BY customer_id;", "SELECT COUNT(*) FROM orders;", "SELECT customer_id FROM orders GROUP BY customer_id;"], answer: 0, why: "`total` is neither grouped nor aggregated, so which of the group's several totals should be shown? The others are fine." },
          { id: "gb-6", type: "mcq", level: 3, q: "You want each customer's spend, counting only orders from June 2024. Where does the date condition belong?", choices: ["WHERE, so rows are filtered before grouping", "HAVING, so it runs after grouping", "ORDER BY", "GROUP BY"], answer: 0, why: "A condition on individual rows belongs in WHERE. HAVING is for conditions on aggregates." },
          { id: "gb-7", type: "short", level: 2, q: "`SELECT city, COUNT(*) FROM customers ____ BY city;`", answers: ["group"], why: "`GROUP BY city` makes one group per city (NULLs form their own group)." }
        ]
      },
      {
        id: "joins-inner", stage: "s3", title: "INNER JOIN", summary: "Combine tables on matching keys.", prereqs: ["group-by-having"], minutes: 15,
        lesson: lesson(
          "Real questions span tables: 'what did each customer spend?' needs customers and orders together.",
          [
            "`FROM a INNER JOIN b ON a.key = b.key` pairs each row of `a` with every row of `b` that satisfies the ON condition. Rows without a partner on either side are **dropped**. `JOIN` alone means INNER JOIN.",
            "Give tables **aliases** (`customers c`) and qualify columns (`c.id`, `o.id`) whenever names could clash. The same column name in two tables is ambiguous otherwise.",
            "If you forget the join condition you get a **Cartesian product**: every row paired with every other (5 customers × 6 orders = 30 rows), almost never what you want."
          ],
          { title: "Orders with customer names", body: "```sql\nSELECT c.name, o.id, o.total\nFROM customers c\nINNER JOIN orders o ON o.customer_id = c.id;\n```\n1. Each of the 6 orders finds its one matching customer.\n2. Six rows result.\n3. **Dev and Esha never appear**, because they have no orders to match." },
          ["Joining on the wrong columns (for example `o.id = c.id`) and getting plausible but wrong rows.", "Forgetting that INNER JOIN removes unmatched rows, which silently changes counts."],
          "A join pairs rows by a key; inner joins keep only the pairs that match."
        ),
        items: [
          { id: "ji-1", type: "mcq", level: 1, q: "How many rows does `SELECT * FROM customers c INNER JOIN orders o ON o.customer_id = c.id;` return?", choices: ["5", "6", "11", "30"], answer: 1, why: "Each of the six orders matches exactly one customer." },
          { id: "ji-2", type: "mcq", level: 2, q: "Which customers are absent from that result?", choices: ["Dev and Esha (no orders)", "Asha", "Ben", "None"], answer: 0, why: "Inner joins drop rows that have no match. Dev and Esha have no orders." },
          { id: "ji-3", type: "short", level: 1, q: "The condition that says how rows match in a join comes after the keyword ____.\n\n`... JOIN orders o ____ o.customer_id = c.id`", answers: ["on"], why: "`ON` holds the join condition." },
          { id: "ji-4", type: "mcq", level: 2, q: "`SELECT SUM(o.total) FROM customers c JOIN orders o ON o.customer_id = c.id WHERE c.name = 'Chitra';` returns:", choices: ["500", "350", "150", "1250"], answer: 0, why: "Chitra's orders are 150, 50 and 300, summing to 500." },
          { id: "ji-5", type: "mcq", level: 3, q: "What happens if you write `FROM customers, orders` and omit any join condition?", choices: ["A Cartesian product: every customer paired with every order (30 rows)", "An error always", "Only matching rows", "Zero rows"], answer: 0, why: "Without a condition nothing restricts the pairings. 5 × 6 = 30 rows." },
          { id: "ji-6", type: "mcq", level: 2, q: "Why write `c.id` and `o.id` instead of `id` in a join?", choices: ["Both tables have a column named id, so plain `id` is ambiguous", "It is faster", "It is required in every query", "It sorts the output"], answer: 0, why: "Qualifying with an alias removes ambiguity and documents where each column comes from." }
        ]
      },
      {
        id: "joins-outer", stage: "s3", title: "LEFT JOIN and finding what's missing", summary: "Keep unmatched rows, and find customers with no orders.", prereqs: ["joins-inner"], minutes: 15,
        lesson: lesson(
          "Some of the best questions are about absence: customers who never bought, products nobody ordered.",
          [
            "`LEFT JOIN` keeps **every row of the left table**. Where there is no match, the right table's columns are filled with `NULL`. (`RIGHT` mirrors it; `FULL` keeps both sides.)",
            "The **anti-join** pattern finds rows with no partner: `LEFT JOIN ... WHERE right.key IS NULL`.",
            "Careful with counting: `COUNT(*)` counts the joined row (including the NULL-filled one), while `COUNT(o.id)` counts only real matches. And a condition on the right table in `WHERE` can silently turn a LEFT JOIN back into an inner one. Put it in `ON` instead."
          ],
          { title: "Customers who never ordered", body: "```sql\nSELECT c.name\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nWHERE o.id IS NULL;\n```\n1. The LEFT JOIN yields 8 rows: 6 matches plus Dev and Esha with NULLs in the order columns.\n2. `o.id IS NULL` keeps only those two.\n3. Result: **Dev, Esha**." },
          ["Filtering the right table in WHERE, which discards the NULL rows you wanted to keep.", "Using `= NULL` instead of `IS NULL` in the anti-join."],
          "LEFT JOIN keeps the left side; NULLs on the right mean 'no match'."
        ),
        items: [
          { id: "jo-1", type: "mcq", level: 1, q: "How many rows does `SELECT * FROM customers c LEFT JOIN orders o ON o.customer_id = c.id;` return?", choices: ["6", "8", "5", "11"], answer: 1, why: "Six matched order rows, plus one row each for Dev and Esha with NULL order columns." },
          { id: "jo-2", type: "mcq", level: 2, q: "In that result, what are `o.id` and `o.total` for Dev?", choices: ["NULL and NULL", "0 and 0", "Dev's row is missing", "An error"], answer: 0, why: "No match means the right-hand columns are NULL, not zero." },
          { id: "jo-3", type: "mcq", level: 2, q: "Which query lists customers who have never placed an order?", choices: ["SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;", "SELECT c.name FROM customers c INNER JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;", "SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id = NULL;", "SELECT name FROM customers WHERE id NOT NULL;"], answer: 0, why: "An inner join already removes unmatched rows, so the second returns nothing. `= NULL` never matches. The fourth is not valid SQL." },
          { id: "jo-4", type: "mcq", level: 3, q: "`SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.name;` What count does Dev get?", choices: ["0", "1", "NULL", "Dev is missing"], answer: 0, why: "Dev's joined row has o.id = NULL, and COUNT(column) skips NULLs, so 0." },
          { id: "jo-5", type: "mcq", level: 3, q: "Same query but with `COUNT(*)`. What does Dev get now?", choices: ["1", "0", "NULL", "2"], answer: 0, why: "COUNT(*) counts the row itself, and Dev has one (NULL-filled) joined row. Count a column from the right table to count real matches." },
          { id: "jo-6", type: "short", level: 2, q: "A join that keeps every row from the left table even without a match is a ____ join.", answers: ["left", "left outer"], why: "LEFT (OUTER) JOIN preserves the left table's rows." },
          { id: "jo-7", type: "mcq", level: 3, q: "You LEFT JOIN customers to orders and add `WHERE o.total > 100`. Dev and Esha vanish. Why?", choices: ["WHERE rejects the NULL-filled rows (NULL > 100 is unknown), undoing the outer join. Put the condition in ON to keep them.", "LEFT JOIN is broken", "Dev and Esha have no names", "total is stored as text"], answer: 0, why: "A WHERE condition on the right table runs after the join and filters out rows with NULLs. A condition in ON restricts which rows match without removing left rows." }
        ]
      },
      {
        id: "subqueries-ctes", stage: "s3", title: "Subqueries and CTEs", summary: "Use one query's result inside another, and name the steps.", prereqs: ["joins-inner"], minutes: 15,
        lesson: lesson(
          "Complex questions are several simple questions in a row. Subqueries and CTEs let you chain them.",
          [
            "A **subquery** is a query inside another. It can produce a list (`WHERE id IN (SELECT ...)`), a single value (`WHERE total > (SELECT AVG(total) FROM orders)`), or a table in FROM (a *derived table*). `EXISTS (SELECT ...)` tests whether any row exists.",
            "A **common table expression** (CTE) names a step at the top: `WITH big AS (SELECT * FROM orders WHERE total > 200) SELECT COUNT(*) FROM big;`. CTEs read top to bottom, can be reused, and make long queries understandable.",
            "Beware `NOT IN` with a subquery that can return NULL: `x NOT IN (1, NULL)` is never true, so the whole filter returns nothing. Prefer `NOT EXISTS` or filter out the NULLs."
          ],
          { title: "Orders above average", body: "```sql\nSELECT id, total FROM orders\nWHERE total > (SELECT AVG(total) FROM orders);\n```\n1. Inner query: average = 208.33.\n2. Outer query keeps totals above it: 250, 400, 300.\n3. Three rows: orders **101, 103, 106**." },
          ["Writing a scalar subquery that can return more than one row.", "Using NOT IN against a column that contains NULLs."],
          "Break big questions into named steps; beware NULLs inside NOT IN."
        ),
        items: [
          { id: "sq-1", type: "mcq", level: 2, q: "`SELECT name FROM customers WHERE id IN (SELECT customer_id FROM orders WHERE total > 200);` returns:", choices: ["Asha, Ben, Chitra", "Ben only", "Asha, Chitra", "Dev, Esha"], answer: 0, why: "Orders over 200: 101 (customer 1), 103 (customer 2), 106 (customer 3). So Asha, Ben and Chitra." },
          { id: "sq-2", type: "mcq", level: 2, q: "`SELECT COUNT(*) FROM orders WHERE total > (SELECT AVG(total) FROM orders);` returns:", choices: ["3", "2", "4", "6"], answer: 0, why: "The average is about 208.3. Totals above it: 250, 400 and 300." },
          { id: "sq-3", type: "short", level: 1, q: "A named step defined with `WITH` is called a common table expression, abbreviated ____.", answers: ["cte", "a cte"], why: "CTEs name intermediate results so a query reads like a recipe." },
          { id: "sq-4", type: "mcq", level: 2, q: "Which is a valid CTE query?", choices: ["WITH big AS (SELECT * FROM orders WHERE total > 200) SELECT COUNT(*) FROM big;", "SELECT COUNT(*) FROM big WITH big AS (SELECT * FROM orders);", "WITH big (SELECT * FROM orders) SELECT * FROM big;", "WITH SELECT * FROM orders AS big;"], answer: 0, why: "The pattern is `WITH name AS (query) main_query`, with the CTE defined before it is used." },
          { id: "sq-5", type: "mcq", level: 3, q: "Why can `WHERE id NOT IN (SELECT customer_id FROM orders)` return no rows at all if some `orders.customer_id` is NULL?", choices: ["`x NOT IN (..., NULL)` is unknown for every x that isn't otherwise matched, so no row passes", "NOT IN is invalid SQL", "NULL equals every value", "It returns every row"], answer: 0, why: "NOT IN expands to `x <> a AND x <> b AND x <> NULL`, and the last term is unknown. Use NOT EXISTS, or add `WHERE customer_id IS NOT NULL` inside the subquery." },
          { id: "sq-6", type: "explain", level: 3, q: "When would you choose a CTE over a nested subquery?", model: "When the logic has several steps, when the same intermediate result is used more than once, or when readability matters: a CTE names each step and reads top to bottom. Performance is often similar, though it depends on the database, so choose for clarity and check the plan if speed matters.", checklist: ["Readability and naming of steps", "Reusing an intermediate result", "Notes performance is often similar, so clarity decides (check the plan)"], why: "Clear queries are easier to verify, and correctness comes first." }
        ]
      },
      {
        id: "window-functions", stage: "s4", title: "Window functions", summary: "Rankings, running totals and comparisons with neighbouring rows.", prereqs: ["group-by-having", "subqueries-ctes"], minutes: 20,
        lesson: lesson(
          "'Top 1 per group', running totals and month-over-month change are everyday analyst tasks, and windows make them easy.",
          [
            "A **window function** computes a value over a set of related rows **without collapsing them**, unlike GROUP BY. The syntax is `function(...) OVER (PARTITION BY group ORDER BY sort)`. `PARTITION BY` restarts the calculation per group; `ORDER BY` orders rows inside the window.",
            "Ranking: `ROW_NUMBER()` gives 1, 2, 3 even for ties; `RANK()` gives ties the same rank and skips (1, 1, 3); `DENSE_RANK()` ties equal without gaps (1, 1, 2).",
            "A **running total** is `SUM(x) OVER (PARTITION BY g ORDER BY d)`. `LAG(x)` / `LEAD(x)` read the previous / next row's value.",
            "Windows are evaluated *after* WHERE and GROUP BY, so you cannot filter on them in WHERE. Compute them in a CTE or subquery, then filter outside."
          ],
          { title: "Each customer's latest order", body: "```sql\nWITH ranked AS (\n  SELECT customer_id, id, order_date,\n         ROW_NUMBER() OVER (PARTITION BY customer_id\n                            ORDER BY order_date DESC) AS rn\n  FROM orders\n)\nSELECT customer_id, id FROM ranked WHERE rn = 1;\n```\n1. Within each customer, number orders newest first.\n2. Keep `rn = 1`.\n3. Result: (1, 102), (2, 103), (3, 106)." },
          ["Trying `WHERE ROW_NUMBER() OVER (...) = 1`. It is not allowed; wrap it in a CTE.", "Using ROW_NUMBER when ties should share a rank."],
          "Windows add per-group context to every row; filter them one level up."
        ),
        items: [
          { id: "wn-1", type: "mcq", level: 1, q: "What distinguishes a window function from a GROUP BY aggregate?", choices: ["It keeps every input row while adding a computed value", "It works on one row only", "It cannot use SUM", "It is always faster"], answer: 0, why: "GROUP BY collapses rows into one per group; a window function annotates each row." },
          { id: "wn-2", type: "mcq", level: 2, q: "`SUM(total) OVER (PARTITION BY customer_id ORDER BY order_date)` for Chitra's third order (106) is:", choices: ["500", "300", "150", "1250"], answer: 0, why: "Running total within customer 3: 150, then 150 + 50 = 200, then 200 + 300 = 500." },
          { id: "wn-3", type: "mcq", level: 2, q: "Scores are 90, 90, 80. What does `DENSE_RANK() OVER (ORDER BY score DESC)` give?", choices: ["1, 1, 2", "1, 1, 3", "1, 2, 3", "1, 2, 2"], answer: 0, why: "Dense ranking gives ties the same rank and leaves no gaps." },
          { id: "wn-4", type: "mcq", level: 2, q: "For the same scores, what does `RANK()` give?", choices: ["1, 1, 3", "1, 1, 2", "1, 2, 3", "1, 2, 1"], answer: 0, why: "RANK gives ties the same rank and then skips: two rows share rank 1, so the next is 3." },
          { id: "wn-5", type: "mcq", level: 3, q: "`LAG(total) OVER (PARTITION BY customer_id ORDER BY order_date)` on order 105 returns:", choices: ["150", "50", "300", "NULL"], answer: 0, why: "LAG reads the previous row in the partition. Chitra's previous order (104) was 150." },
          { id: "wn-6", type: "mcq", level: 3, q: "You want each customer's most recent order. What is the right approach?", choices: ["Compute ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC) in a CTE, then keep rn = 1", "Write WHERE ROW_NUMBER() OVER (...) = 1 directly", "GROUP BY customer_id, order_date", "ORDER BY order_date DESC LIMIT 1"], answer: 0, why: "Window functions cannot appear in WHERE, so rank in a CTE and filter outside. A plain LIMIT 1 returns only one row overall, not one per customer." },
          { id: "wn-7", type: "short", level: 2, q: "Which clause inside `OVER (...)` restarts the calculation for each group?\n\n`____ BY customer_id`", answers: ["partition"], why: "`PARTITION BY` splits the rows into independent windows." }
        ]
      },
      {
        id: "query-design", stage: "s4", title: "How queries run and perform", summary: "Logical order of evaluation, indexes and reading an execution plan.", prereqs: ["window-functions"], minutes: 20,
        lesson: lesson(
          "Knowing the order in which SQL is evaluated explains most syntax errors, and indexes explain most slow queries.",
          [
            "SQL is written as SELECT first, but **evaluated** in this logical order: FROM / JOIN, WHERE, GROUP BY, HAVING, window functions and SELECT, DISTINCT, ORDER BY, LIMIT. That is why a SELECT alias can be used in ORDER BY but not (in standard SQL) in WHERE: it doesn't exist yet. Some databases relax this for GROUP BY or HAVING.",
            "An **index** (usually a B-tree) lets the database find rows by a column without scanning the whole table. It speeds up equality and range lookups, joins and sorts on that column, but every index adds storage and slows INSERT, UPDATE and DELETE.",
            "Write **sargable** predicates: wrapping an indexed column in a function (`WHERE DATE_FORMAT(order_date, '%Y-%m') = '2024-06'`) usually prevents index use. Compare the bare column to a range instead (`order_date >= '2024-06-01' AND order_date < '2024-07-01'`).",
            "To see what the database will do, prefix a query with `EXPLAIN` (or `EXPLAIN ANALYZE`) and look for full table scans on large tables."
          ],
          { title: "Fixing a slow monthly report", body: "**Slow:**\n```sql\nSELECT * FROM orders\nWHERE DATE_FORMAT(order_date, '%Y-%m') = '2024-06';\n```\nThe function is applied to every row, so an index on `order_date` cannot be used.\n\n**Fast:**\n```sql\nSELECT id, total FROM orders\nWHERE order_date >= '2024-06-01' AND order_date < '2024-07-01';\n```\nA range on the bare column can use the index. We also named just the columns we need." },
          ["Adding indexes on every column. Writes slow down and most would never be used.", "Optimising without measuring. Check the plan first."],
          "Know the evaluation order, keep predicates sargable, index what you filter and join on, and measure with EXPLAIN."
        ),
        items: [
          { id: "qd-1", type: "order", level: 2, q: "Order the logical evaluation of a SELECT query.", steps: ["FROM / JOIN", "WHERE", "GROUP BY", "HAVING", "SELECT", "ORDER BY", "LIMIT"], why: "Rows are produced and joined, filtered, grouped, group-filtered, projected, sorted and finally trimmed. This explains alias visibility and why HAVING can use aggregates but WHERE cannot." },
          { id: "qd-2", type: "mcq", level: 2, q: "Why does `SELECT total * 2 AS dbl FROM orders WHERE dbl > 300;` fail in standard SQL?", choices: ["WHERE is evaluated before SELECT, so the alias doesn't exist yet", "dbl is a reserved word", "Aliases cannot contain digits", "total is text"], answer: 0, why: "Repeat the expression (`WHERE total * 2 > 300`) or wrap the query in a subquery or CTE." },
          { id: "qd-3", type: "mcq", level: 2, q: "What does a B-tree index on `orders(customer_id)` mainly speed up?", choices: ["Finding rows by customer_id (equality or range) without scanning the whole table", "Inserting new rows", "Reducing disk usage", "Sorting unrelated columns"], answer: 0, why: "Indexes trade write cost and storage for faster lookups, joins and sorts on the indexed column." },
          { id: "qd-4", type: "mcq", level: 3, q: "Which predicate is most likely to prevent normal use of an index on `order_date`?", choices: ["WHERE order_date >= '2024-06-01'", "WHERE order_date = '2024-06-15'", "WHERE DATE_FORMAT(order_date, '%Y-%m') = '2024-06'", "WHERE order_date BETWEEN '2024-06-01' AND '2024-06-30'"], answer: 2, why: "Applying a function to the column forces the database to compute it for every row. The other predicates compare the bare column, so the index can be used." },
          { id: "qd-5", type: "short", level: 1, q: "The command prefix that shows the database's execution plan for a query is ____.", answers: ["explain", "explain analyze"], why: "`EXPLAIN` reveals scans, joins and index use; `EXPLAIN ANALYZE` also runs it and reports real timings." },
          { id: "qd-6", type: "explain", level: 3, q: "Indexes speed up reads, so why not index every column?", model: "Every index must be updated on each INSERT, UPDATE and DELETE, so writes get slower; indexes also consume storage and memory, and many would never be used. Index the columns that are frequently used in filters, joins and sorting, and confirm the benefit with EXPLAIN.", checklist: ["Slows down writes", "Uses extra storage and memory", "Index columns used in filters, joins and sorts, and verify with EXPLAIN"], why: "Performance work is about trade-offs, guided by measurement." }
        ]
      }
    ],
    projects: [
      {
        id: "proj-questions", stage: "s2", title: "Answer five business questions",
        brief: "Create the practice tables in any SQL playground (SQLite, DuckDB, PostgreSQL or an online sandbox) and answer these questions with queries.\n\n```sql\nCREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT, signup_date DATE);\nCREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), order_date DATE, total INTEGER);\nINSERT INTO customers VALUES (1,'Asha','Pune','2024-01-15'),(2,'Ben','Delhi','2024-02-20'),(3,'Chitra','Pune','2024-03-05'),(4,'Dev','Mumbai','2024-03-18'),(5,'Esha',NULL,'2024-04-02');\nINSERT INTO orders VALUES (101,1,'2024-05-01',250),(102,1,'2024-05-09',100),(103,2,'2024-05-10',400),(104,3,'2024-06-01',150),(105,3,'2024-06-15',50),(106,3,'2024-06-20',300);\n```\n\n1. How many customers are there per city? Show unknown cities as 'Unknown'.\n2. What is the total spend per customer, highest first?\n3. Which customers placed at least two orders?\n4. Which orders are above the average order value?\n5. Label every order small (under 100), medium (100-299) or large (300+).",
        deliverable: "A text file with each question, your query, and its result.",
        requires: ["group-by-having", "nulls-case"],
        rubric: ["All five queries run without errors", "Question 1 handles the NULL city with COALESCE", "Question 3 uses GROUP BY with HAVING (not WHERE)", "Question 4 uses a subquery or CTE for the average", "Question 5's CASE branches are in a sensible order", "You predicted each result before running it and checked your prediction"]
      },
      {
        id: "proj-report", stage: "s3", title: "Customer activity report",
        brief: "Write **one query** that lists every customer with their number of orders and total spend (zero, not NULL, for customers with no orders) and an `activity` column that says 'inactive' when they have no orders and 'active' otherwise. Sort by spend, highest first.",
        deliverable: "The final query and its output table, with a sentence explaining why you chose LEFT JOIN.",
        requires: ["joins-outer", "subqueries-ctes"],
        rubric: ["Includes Dev and Esha with zero orders and zero spend", "Uses a LEFT JOIN and counts a right-table column (not COUNT(*))", "Uses COALESCE for the spend", "Uses CASE for the activity label", "Sorted by spend descending"]
      },
      {
        id: "proj-capstone", stage: "s4", title: "Capstone: analyse a real dataset",
        brief: "Pick a public CSV dataset that interests you (open-government data, sports results, a Kaggle-style table), load it into SQLite or DuckDB, and answer **five real questions** about it.\n\nYour analysis must use at least: a **join** (you may split the file into two tables), a **CTE**, a **window function**, and an **anti-join** or NOT EXISTS. Check one slow query with `EXPLAIN` and improve it.",
        deliverable: "A one-page write-up: the five questions, queries, results, three findings in plain language, and the before and after of your EXPLAIN improvement.",
        requires: ["window-functions", "query-design"],
        rubric: ["Five questions are specific and answerable from the data", "Includes a join, a CTE, a window function and an anti-join or NOT EXISTS", "Results were sanity-checked (row counts, spot checks) before being reported", "One query was examined with EXPLAIN and improved, with the change explained", "Findings are written for a non-technical reader"]
      }
    ],
    sources: [
      { title: "A Relational Model of Data for Large Shared Data Banks", author: "E. F. Codd, Communications of the ACM", year: 1970 },
      { title: "Learning SQL (3rd edition)", author: "Alan Beaulieu, O'Reilly", year: 2020 },
      { title: "SQL Performance Explained", author: "Markus Winand", year: 2012 },
      { title: "ISO/IEC 9075 (the SQL standard)", author: "ISO/IEC" },
      { title: "PostgreSQL Documentation: The SQL Language", author: "PostgreSQL Global Development Group" }
    ]
  });
})(typeof window !== "undefined" ? window : globalThis);
