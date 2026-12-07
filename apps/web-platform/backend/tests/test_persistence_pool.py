from app import persistence


class _FakeCursor:
    def __init__(self, row=None):
        self._row = row
        self.rowcount = 1

    def fetchone(self):
        return self._row

    def fetchall(self):
        return []


class _FakeConn:
    def __init__(self):
        self.closed = False
        self.executed = []
        self.commits = 0

    def execute(self, sql, params=None):
        self.executed.append(str(sql).strip())
        if "SELECT value FROM auracraft_state" in str(sql):
            return _FakeCursor(row=({"ok": True},))
        return _FakeCursor(row=(1,))

    def commit(self):
        self.commits += 1

    def rollback(self):
        pass

    def close(self):
        self.closed = True


def test_persistence_reuses_pooled_connection_and_initializes_schema_once(monkeypatch):
    persistence.close_pool()
    created = []

    def fake_connect(url, connect_timeout=8):
        conn = _FakeConn()
        created.append(conn)
        return conn

    import psycopg

    monkeypatch.setattr(psycopg, "connect", fake_connect)
    monkeypatch.setenv("DATABASE_URL", "postgresql://user:pass@localhost:5432/testdb")

    found1, val1 = persistence.read_state("k1")
    found2, val2 = persistence.read_state("k2")

    assert (found1, val1) == (True, {"ok": True})
    assert (found2, val2) == (True, {"ok": True})
    assert len(created) == 1
    schema_creates = [q for q in created[0].executed if "CREATE TABLE IF NOT EXISTS auracraft_state" in q]
    assert len(schema_creates) == 1
    persistence.close_pool()
