/* Verifies the hand-computed SQL answers in the SQL course against a real engine (node:sqlite, Node >= 22.5). */
let DatabaseSync;
try { ({ DatabaseSync } = require('node:sqlite')); } catch (e) { console.log('node:sqlite unavailable; skipping'); process.exit(0); }
const db = new DatabaseSync(':memory:');
db.exec(`CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT, signup_date TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, total INTEGER);
INSERT INTO customers VALUES (1,'Asha','Pune','2024-01-15'),(2,'Ben','Delhi','2024-02-20'),(3,'Chitra','Pune','2024-03-05'),(4,'Dev','Mumbai','2024-03-18'),(5,'Esha',NULL,'2024-04-02');
INSERT INTO orders VALUES (101,1,'2024-05-01',250),(102,1,'2024-05-09',100),(103,2,'2024-05-10',400),(104,3,'2024-06-01',150),(105,3,'2024-06-15',50),(106,3,'2024-06-20',300);`);
const q = (sql) => db.prepare(sql).all().map((r) => Object.values(r).join('|')).join(' ; ');
const checks = [
  ["SELECT name FROM customers WHERE city = 'Pune'", 'Asha ; Chitra'],
  ["SELECT id FROM orders WHERE total BETWEEN 100 AND 250 ORDER BY id", '101 ; 102 ; 104'],
  ["SELECT name FROM customers WHERE name LIKE '_sha' ORDER BY id", 'Asha ; Esha'],
  ["SELECT name FROM customers WHERE city = 'Pune' OR city = 'Delhi' AND signup_date > '2024-02-28' ORDER BY id", 'Asha ; Chitra'],
  ["SELECT COUNT(*) FROM orders WHERE total >= 100 AND total < 300", '3'],
  ["SELECT COUNT(*) FROM (SELECT DISTINCT city FROM customers)", '4'],
  ["SELECT id FROM orders ORDER BY total DESC LIMIT 1", '103'],
  ["SELECT name FROM customers WHERE city <> 'Pune' ORDER BY id", 'Ben ; Dev'],
  ["SELECT COALESCE(city,'Unknown') FROM customers WHERE id=5", 'Unknown'],
  ["SELECT CASE WHEN total >= 100 THEN 'medium' WHEN total >= 300 THEN 'big' ELSE 'small' END FROM orders WHERE id=106", 'medium'],
  ["SELECT COUNT(*), COUNT(city), COUNT(DISTINCT city) FROM customers", '5|4|3'],
  ["SELECT SUM(total) FROM orders", '1250'],
  ["SELECT ROUND(AVG(total),1) FROM orders", '208.3'],
  ["SELECT MAX(total)-MIN(total) FROM orders", '350'],
  ["SELECT COUNT(*) FROM (SELECT customer_id FROM orders GROUP BY customer_id)", '3'],
  ["SELECT customer_id FROM orders GROUP BY customer_id HAVING COUNT(*) >= 2 ORDER BY 1", '1 ; 3'],
  ["SELECT customer_id FROM orders GROUP BY customer_id HAVING SUM(total) > 380 ORDER BY 1", '2 ; 3'],
  ["SELECT COUNT(*) FROM customers c INNER JOIN orders o ON o.customer_id = c.id", '6'],
  ["SELECT SUM(o.total) FROM customers c JOIN orders o ON o.customer_id = c.id WHERE c.name = 'Chitra'", '500'],
  ["SELECT COUNT(*) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id", '8'],
  ["SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL ORDER BY c.id", 'Dev ; Esha'],
  ["SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.name HAVING c.name='Dev'", 'Dev|0'],
  ["SELECT c.name, COUNT(*) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.name HAVING c.name='Dev'", 'Dev|1'],
  ["SELECT name FROM customers WHERE id IN (SELECT customer_id FROM orders WHERE total > 200) ORDER BY id", 'Asha ; Ben ; Chitra'],
  ["SELECT COUNT(*) FROM orders WHERE total > (SELECT AVG(total) FROM orders)", '3'],
  ["SELECT SUM(total) OVER (PARTITION BY customer_id ORDER BY order_date) FROM orders WHERE customer_id=3 ORDER BY order_date", '150 ; 200 ; 500'],
  ["SELECT total FROM (SELECT total, LAG(total) OVER (PARTITION BY customer_id ORDER BY order_date) AS p, id FROM orders) WHERE id=105", '50'],
  ["SELECT p FROM (SELECT id, LAG(total) OVER (PARTITION BY customer_id ORDER BY order_date) AS p FROM orders) WHERE id=105", '150'],
  ["WITH ranked AS (SELECT customer_id, id, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC) rn FROM orders) SELECT customer_id||'-'||id FROM ranked WHERE rn=1 ORDER BY 1", '1-102 ; 2-103 ; 3-106'],
  ["SELECT s, RANK() OVER (ORDER BY s DESC) FROM (SELECT 90 s UNION ALL SELECT 90 UNION ALL SELECT 80)", '90|1 ; 90|1 ; 80|3'],
  ["SELECT s, DENSE_RANK() OVER (ORDER BY s DESC) FROM (SELECT 90 s UNION ALL SELECT 90 UNION ALL SELECT 80)", '90|1 ; 90|1 ; 80|2'],
  ["SELECT COUNT(*) FROM customers c, orders o", '30'],
];
let bad = 0;
for (const [sql, want] of checks) {
  let got; try { got = q(sql); } catch (e) { got = 'ERROR ' + e.message; }
  if (got !== want) { bad++; console.log('✗', sql, '\n   expected:', want, '\n   got:     ', got); }
}
console.log(bad ? bad + ' mismatches' : 'All ' + checks.length + ' SQL answers verified against SQLite');
process.exit(bad ? 1 : 0);
