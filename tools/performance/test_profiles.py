import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace

from metrics import Observations, Results
from profiles import PROFILES, plan
from report import diagnostics


def options(profile, **changes):
    return SimpleNamespace(**{
        "profile": profile, "max_users": 1000, "normal_users": 25,
        "stage_seconds": 45, "spawn_rate": 25, "spike_rate": 1000,
        "recovery_seconds": 90, "soak_seconds": 1800, **changes,
    })


class ProfilesTest(unittest.TestCase):
    def test_all_have_valid_stages(self):
        for name in PROFILES:
            with self.subTest(name=name):
                self.assertTrue(all(0 < s.users <= 1000 and s.seconds > 0 for s in plan(options(name))))

    def test_progression_respects_nonstandard_ceiling(self):
        self.assertEqual([stage.users for stage in plan(options("breakpoint", max_users=60))], [10, 25, 50, 60])

    def test_spike_drops_back_and_uses_separate_spawn_rate(self):
        normal, peak, recovery = plan(options("spike", max_users=200))
        self.assertEqual((normal.users, peak.users, recovery.users), (25, 200, 25))
        self.assertGreater(peak.spawn, normal.spawn)


class MetricsTest(unittest.TestCase):
    def test_goals_are_strict_and_phases_use_independent_histograms(self):
        with TemporaryDirectory() as folder:
            results = Results(Path(folder))
            for latency in range(1, 101):
                results.add("nivel-10", "estable", "GET", "/api/v1/tareas/", latency, 200, False, False, 100)
            results.add("nivel-10", "rampa", "GET", "/api/v1/tareas/", 3000, 0, True, True, 0)
            steady = results.total("nivel-10", "estable")
            self.assertEqual([steady.percentile(q) for q in (.50, .95, .99)], [50, 95, 99])
            self.assertTrue(steady.meets_goals(100))
            self.assertEqual(steady.row(4)["rps"], 25)
            self.assertEqual(steady.row(4)["bytes_per_second"], 2500)
            self.assertEqual(results.total("nivel-10", "rampa").timeouts, 1)

        saturated = Observations()
        for i in range(100):
            saturated.add(1999, 503 if i == 0 else 200, i == 0, False, 0)
        self.assertFalse(saturated.meets_goals(100))
        self.assertFalse(saturated.saturated(100))

    def test_capacity_does_not_infer_beyond_generator_pressure(self):
        stage = {"stage": "nivel-10", "target_users": "10", "started": "1", "ended": "5",
                 "completed": "True", "requests": "25", "p95_ms": "100", "failure_pct": "0", "rps": "5"}
        resources = [{"timestamp": "2", "locust_cpu_pct": "40"}, {"timestamp": "4", "locust_cpu_pct": "41"}]
        capacity, _, _, generator, _ = diagnostics([stage], resources, 20, 0.5, False)
        self.assertIsNone(capacity)
        self.assertTrue(generator)


    def test_incomplete_stage_is_distinct_from_insufficient_samples(self):
        stage = {"stage": "nivel-100", "target_users": "100", "started": "1", "ended": "8",
                 "completed": "False", "requests": "121", "p95_ms": "8000", "failure_pct": "100"}
        capacity, _, _, _, qualified = diagnostics([stage], [], 20, 0.5, False)
        self.assertIsNone(capacity)
        self.assertIn("etapa interrumpida", qualified[0][1])


if __name__ == "__main__":
    unittest.main()
