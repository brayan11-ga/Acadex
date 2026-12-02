"""Aggregate request timings by stage, phase and endpoint."""
import csv
import json
from collections import Counter, defaultdict
from dataclasses import dataclass, field
from math import ceil

P95_LIMIT = 2000
FAIL_LIMIT = 0.01


@dataclass
class Observations:
    latencies: Counter = field(default_factory=Counter)
    statuses: Counter = field(default_factory=Counter)
    requests: int = 0
    failures: int = 0
    timeouts: int = 0
    bytes_received: int = 0

    def add(self, duration, status, failed, timed_out, bytes_received):
        self.latencies[max(0, round(duration))] += 1
        if status:
            self.statuses[status] += 1
        self.requests += 1
        self.failures += int(failed)
        self.timeouts += int(timed_out)
        self.bytes_received += bytes_received

    def percentile(self, quantile):
        if not self.requests:
            return None
        rank = ceil(self.requests * quantile)
        for duration, count in sorted(self.latencies.items()):
            rank -= count
            if rank <= 0:
                return duration

    @property
    def failure_rate(self):
        return self.failures / self.requests if self.requests else None

    def meets_goals(self, minimum):
        return (self.requests >= minimum and self.percentile(0.95) < P95_LIMIT
                and self.failure_rate < FAIL_LIMIT)

    def saturated(self, minimum):
        return (self.requests >= minimum
                and (self.failure_rate >= 0.20 or self.percentile(0.95) >= 6000))

    def row(self, duration):
        return {
            "requests": self.requests,
            "rps": round(self.requests / duration, 3) if duration > 0 else None,
            "successful_rps": round((self.requests - self.failures) / duration, 3) if duration > 0 else None,
            "bytes_per_second": round(self.bytes_received / duration, 3) if duration > 0 else None,
            "p50_ms": self.percentile(0.50),
            "p95_ms": self.percentile(0.95),
            "p99_ms": self.percentile(0.99),
            "http_errors": sum(n for code, n in self.statuses.items() if code >= 400),
            "http_statuses": json.dumps(dict(sorted(self.statuses.items()))),
            "failures": self.failures,
            "timeouts": self.timeouts,
            "failure_pct": round(self.failure_rate * 100, 4) if self.requests else None,
        }


class Results:
    def __init__(self, directory):
        self.directory = directory
        self.buckets = defaultdict(Observations)
        self.phases = []
        self.timeline = []

    def add(self, stage, phase, method, name, *sample):
        self.buckets[stage, phase, method, name].add(*sample)
        self.buckets[stage, phase, "ALL", "*"].add(*sample)

    def total(self, stage, phase):
        return self.buckets[stage, phase, "ALL", "*"]

    def export(self, metadata):
        rows = []
        for phase in self.phases:
            duration = phase["ended"] - phase["started"]
            self.total(phase["stage"], phase["phase"])
            for (stage, name, method, endpoint), stats in sorted(self.buckets.items()):
                if stage != phase["stage"] or name != phase["phase"]:
                    continue
                rows.append({
                    **phase, "seconds": round(duration, 3), "method": method,
                    "endpoint": endpoint, **stats.row(duration),
                })
        write_csv(self.directory / "stages.csv", rows)
        write_csv(self.directory / "users.csv", self.timeline)
        (self.directory / "locust-run.json").write_text(
            json.dumps(metadata, ensure_ascii=False, indent=2), encoding="utf-8"
        )


def write_csv(path, rows):
    with path.open("w", encoding="utf-8", newline="") as sink:
        if rows:
            writer = csv.DictWriter(sink, fieldnames=rows[0].keys())
            writer.writeheader()
            writer.writerows(rows)
