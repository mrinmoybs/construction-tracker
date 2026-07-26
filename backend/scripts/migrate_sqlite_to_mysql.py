import sqlite3
import mysql.connector
from mysql.connector import Error
from datetime import datetime, timezone

SQLITE_PATH = r"C:\D-Drive\Project-Calc\construction-tracker\backend\prisma\dev.db"

MYSQL_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "",
    "database": "construction_tracker",
}

TABLES_IN_ORDER = ["Project", "Person", "Transaction"]

COLUMNS = {
    "Project": ["id", "name", "description", "created_at"],
    "Person": ["id", "project_id", "name", "role", "contact"],
    "Transaction": [
        "id", "project_id", "person_id", "counterparty_person_id",
        "type", "side", "amount", "category", "description", "date", "created_at",
    ],
}

DT_COLS = {"Project": {"created_at"}, "Transaction": {"date", "created_at"}}

TABLE_COUNT_SQL = {
    "Project": "SELECT COUNT(*) FROM `Project`",
    "Person": "SELECT COUNT(*) FROM `Person`",
    "Transaction": "SELECT COUNT(*) FROM `Transaction`",
}


def ms_to_mysql_dt(ms_val):
    if ms_val is None:
        return None
    try:
        return datetime.fromtimestamp(ms_val / 1000, tz=timezone.utc).strftime("%Y-%m-%d %H:%M:%S.%f")[:23]
    except (OSError, ValueError, OverflowError):
        return None


def mysql_escape(val):
    if val is None:
        return "NULL"
    if isinstance(val, (int, float)):
        if isinstance(val, float) and val != val:
            return "NULL"
        return str(val)
    s = str(val)
    s = s.replace("\\", "\\\\")
    s = s.replace("'", "\\'")
    s = s.replace('"', '\\"')
    s = s.replace("\n", "\\n")
    s = s.replace("\r", "\\r")
    return "'" + s + "'"


def build_insert_stmt(table, rows, columns):
    if not rows:
        return ""
    col_list = ", ".join(f"`{c}`" for c in columns)
    value_rows = []
    for r in rows:
        vals = []
        for c in columns:
            raw = r[c]
            if c in DT_COLS.get(table, set()):
                raw = ms_to_mysql_dt(raw)
            vals.append(mysql_escape(raw))
        value_rows.append("(" + ", ".join(vals) + ")")
    return (
        f"INSERT INTO `{table}` ({col_list}) VALUES\n"
        + ",\n".join(value_rows)
        + ";"
    )


def read_sqlite_data(sqlite_conn):
    data = {}
    for table in TABLES_IN_ORDER:
        rows = sqlite_conn.execute(f'SELECT * FROM "{table}"').fetchall()
        data[table] = [dict(r) for r in rows]
        print(f"  {table}: {len(rows)} rows")
    return data


def insert_into_mysql(mysql_conn, data):
    cursor = mysql_conn.cursor()
    total = 0
    for table in TABLES_IN_ORDER:
        rows = data[table]
        if not rows:
            continue
        sql = build_insert_stmt(table, rows, COLUMNS[table])
        if not sql:
            continue
        try:
            cursor.execute(sql)
            mysql_conn.commit()
            affected = cursor.rowcount if cursor.rowcount != -1 else len(rows)
            print(f"  {table}: inserted {affected} rows")
            total += len(rows)
        except Error as e:
            mysql_conn.rollback()
            print(f"  {table}: BULK INSERT failed, falling back to row-by-row: {e}")
            for r in rows:
                try:
                    stmt = build_insert_stmt(table, [r], COLUMNS[table])
                    cursor.execute(stmt)
                    mysql_conn.commit()
                    total += 1
                except Error as e2:
                    print(f"    SKIP row {r.get('id', '?')}: {e2}")
    return total


def verify_row_counts(sqlite_data, mysql_conn):
    print("\n--- Row count verification ---")
    cursor = mysql_conn.cursor()
    for table in TABLES_IN_ORDER:
        sqlite_count = len(sqlite_data[table])
        cursor.execute(TABLE_COUNT_SQL[table])
        mysql_count = cursor.fetchone()[0]
        status = "OK" if sqlite_count == mysql_count else "MISMATCH"
        print(f"  {table}: SQLite={sqlite_count}  MySQL={mysql_count}  [{status}]")
    cursor.close()


def main():
    print("=" * 60)
    print("SQLite -> MySQL Migration")
    print("=" * 60)

    print("\n[1] Connecting to SQLite...")
    sqlite_conn = sqlite3.connect(SQLITE_PATH)
    sqlite_conn.row_factory = sqlite3.Row
    print("  Connected.")

    print("\n[2] Reading data from SQLite...")
    try:
        data = read_sqlite_data(sqlite_conn)
    finally:
        sqlite_conn.close()
        print("  SQLite connection closed.")

    print("\n[3] Connecting to MySQL...")
    mysql_conn = mysql.connector.connect(**MYSQL_CONFIG)
    print("  Connected.")

    try:
        print("\n[4] Disabling foreign key checks...")
        cursor = mysql_conn.cursor()
        cursor.execute("SET FOREIGN_KEY_CHECKS = 0")
        cursor.close()

        print("\n[5] Truncating existing data...")
        for table in reversed(TABLES_IN_ORDER):
            cursor = mysql_conn.cursor()
            cursor.execute(f"TRUNCATE TABLE `{table}`")
            cursor.close()
        print("  Done.")

        print("\n[6] Inserting data into MySQL...")
        total = insert_into_mysql(mysql_conn, data)
        print(f"\n  Total rows inserted: {total}")

        print("\n[7] Re-enabling foreign key checks...")
        cursor = mysql_conn.cursor()
        cursor.execute("SET FOREIGN_KEY_CHECKS = 1")
        cursor.close()

        print("\n[8] Verifying row counts...")
        verify_row_counts(data, mysql_conn)

        print("\n" + "=" * 60)
        print("Migration completed successfully!")
        print("=" * 60)

    except Error as e:
        print(f"\nMIGRATION FAILED: {e}")
        mysql_conn.rollback()
        raise
    finally:
        if mysql_conn.is_connected():
            mysql_conn.close()
            print("  MySQL connection closed.")


if __name__ == "__main__":
    main()
