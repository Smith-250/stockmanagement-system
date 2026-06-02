import mysql from "mysql2/promise";
import { readFileSync } from "fs";

const sql = readFileSync(new URL("schema.sql", import.meta.url), "utf8");

// Create database first
const conn = await mysql.createConnection({ host: "localhost", user: "root", password: "", port: 3306 });
await conn.execute("CREATE DATABASE IF NOT EXISTS SMS");
await conn.end();

// Now connect to SMS and run the rest
const db = await mysql.createConnection({ host: "localhost", user: "root", password: "", port: 3306, database: "SMS" });

const statements = sql.split(";").map((s) => s.trim()).filter(Boolean);

for (const stmt of statements) {
  if (stmt.toUpperCase().startsWith("CREATE DATABASE") || stmt.toUpperCase().startsWith("USE SMS")) continue;
  try {
    // Use query() for statements that don't support prepared protocol
    await db.query(stmt);
    const firstLine = stmt.split("\n")[0].trim();
    console.log(`OK: ${firstLine}...`);
  } catch (err) {
    if (err.code === "ER_DUP_KEYNAME") {
      console.log(`SKIP (already exists): ${stmt.split("\n")[0].trim()}...`);
    } else {
      console.error(`ERROR: ${err.message}`);
      console.error(`  in statement: ${stmt.slice(0, 80)}...`);
    }
  }
}

await db.end();
console.log("Done.");
