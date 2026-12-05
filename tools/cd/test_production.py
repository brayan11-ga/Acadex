"""Provider-contract fixtures. No test opens a network connection or deploys."""
import copy
import json
import os
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

from tools.cd import production as cd

SHA = "a" * 40
OLD = "b" * 40
TAG = "v1.0.0-rc.1"
REQUEST = cd.request
RENDER_ID = "dep-new42"
PAGES_ID = "12345678-1234-1234-1234-123456789abc"
OLD_PAGES = "00000000-0000-0000-0000-000000000001"
NOW = datetime(2026, 12, 3, 3, 30, tzinfo=timezone.utc)


def render(sha=OLD, id_="dep-old42", status="live"):
    return {"id": id_, "commit": {"id": sha}, "status": status}


def pages(sha=OLD, id_=OLD_PAGES, **metadata):
    return {
        "id": id_, "environment": "production", "is_skipped": False,
        "deployment_trigger": {"metadata": {"commit_hash": sha, "branch": "main",
                                              "commit_dirty": False, **metadata}},
        "latest_stage": {"name": "deploy", "status": "success"},
    }


class ProductionContract(unittest.TestCase):
    def setUp(self):
        self.directory = self.enterContext(tempfile.TemporaryDirectory())
        self.enterContext(patch.object(cd, "now", return_value=NOW))
        self.network = self.enterContext(patch.object(cd, "request", side_effect=AssertionError("network")))
        self.http = self.enterContext(patch.object(cd, "Http", side_effect=AssertionError("public network")))
        self.process = self.enterContext(patch.object(cd.subprocess, "run", side_effect=AssertionError("process")))
        self.env = {
            "GITHUB_ACTIONS": "true", "GITHUB_REPOSITORY": cd.REPO, "GITHUB_EVENT_NAME": "workflow_dispatch",
            "GITHUB_REF": "refs/heads/main", "GITHUB_RUN_ATTEMPT": "1", "GITHUB_SHA": SHA,
            "GITHUB_ACTOR": "despachador", "GITHUB_RUN_ID": "42", "CD_SHA": SHA, "CD_TAG": TAG,
            "CD_CHANGE_ISSUE": "125",
            "CD_BACKUP_RUN": "25", "CD_WRITES_SUSPENDED_AT": "2026-12-02T22:09:00-05:00",
            "CD_ROLLBACK_DEADLINE": "2026-12-02T23:15:00-05:00", "CD_EVIDENCE_DIR": self.directory,
            "CD_SMOKE_CONFIGURED": "true", "ACADEX_SMOKE_BEARER_TOKEN": "synthetic.secret.fixture",
        }
        self.release = cd.Release(self.env)

    def github_fixtures(self):
        response = {
            "/environments/production-cd": {
                "id": 600,
                "deployment_branch_policy": {"custom_branch_policies": True},
                "protection_rules": [{"type": "required_reviewers", "prevent_self_review": True,
                                      "reviewers": [{"type": "User"}]}],
            },
            "/environments/production-cd/deployment-branch-policies": {
                "total_count": 1, "branch_policies": [{"type": "branch", "name": "main"}],
            },
            "/actions/runs/42/approvals": [
                {"state": "approved", "user": {"login": "revisor"},
                 "environments": [{"id": 600, "name": "production-cd"}]},
            ],
            "/branches/main": {"protected": True, "commit": {"sha": SHA}},
            "/issues/125": {"number": 125, "state": "open"},
            f"/git/ref/tags/{TAG}": {"ref": f"refs/tags/{TAG}", "object": {"type": "tag", "sha": OLD}},
            f"/git/tags/{OLD}": {"object": {"type": "commit", "sha": SHA}},
            "/actions/workflows/ci.yml/runs": {"workflow_runs": [
                {"id": 19, "head_sha": SHA, "head_branch": "main", "event": "push",
                 "status": "completed", "conclusion": "success", "run_attempt": 1},
            ]},
            "/actions/runs/19/attempts/1/jobs": {"jobs": [
                {"name": label, "status": "completed", "conclusion": "success"} for label in cd.CI_JOBS
            ]},
            "/actions/runs/25": {
                "id": 25, "workflow_id": 808, "head_sha": SHA, "head_branch": "main", "event": "workflow_dispatch",
                "status": "completed", "conclusion": "success", "run_attempt": 2,
                "run_started_at": "2026-12-03T03:10:00Z", "updated_at": "2026-12-03T03:20:00Z",
            },
            "/actions/workflows/backup.yml": {"id": 808},
            "/actions/runs/25/attempts/2/jobs": {"jobs": [
                {"name": "backup", "status": "completed", "conclusion": "success",
                 "started_at": "2026-12-03T03:10:00Z", "completed_at": "2026-12-03T03:20:00Z", "steps": [
                    {"name": "Subir respaldo completo a Cloudflare R2", "conclusion": "success"},
                ]},
            ]},
        }
        self.release.github = MagicMock(side_effect=lambda path: response[path.split("?")[0]])
        return response

    def provider_fixtures(self):
        service = {
            "type": "web_service", "suspended": "not_suspended", "repo": f"https://github.com/{cd.REPO}",
            "branch": "main", "autoDeployTrigger": "off", "rootDir": "backend",
            "serviceDetails": {
                "runtime": "docker", "url": cd.API_PROD, "healthCheckPath": "/health/live",
                "envSpecificDetails": {"preDeployCommand": "python -m scripts.migrar_bd"},
                "maintenanceMode": {"enabled": True, "uri": cd.PAGES_PROD + "/maintenance/"},
            },
        }
        project = {"production_branch": "main", "subdomain": "acadex-2r2.pages.dev",
                   "source": {"type": "github", "config": {"owner": "brayan11-ga", "repo_name": "Acadex",
                                                         "production_deployments_enabled": False}},
                   "canonical_deployment": pages(),
                   "deployment_configs": {"production": {"env_vars": {"VITE_API_URL": {"value": cd.API_PROD}}}}}
        self.release.render = MagicMock(return_value=service)
        self.release.pages = MagicMock(return_value=project)
        self.http.side_effect = None
        self.http.return_value.call.return_value.expect.return_value.json.return_value = {"status": "maintenance"}
        return service, project

    def test_wrong_event_branch_sha_and_rerun_are_blocked(self):
        for key, value in {"GITHUB_EVENT_NAME": "pull_request", "GITHUB_REF": "refs/heads/develop",
                           "CD_SHA": OLD, "GITHUB_RUN_ATTEMPT": "2"}.items():
            with self.subTest(key=key), self.assertRaises(cd.Stop):
                cd.Release({**self.env, key: value})

    def test_accepts_annotated_rc_without_github_release(self):
        self.github_fixtures()
        self.release.gates()
        self.assertEqual(self.release.evidence["tag_object"], OLD)
        self.assertEqual(self.release.evidence["ci"]["run_id"], 19)
        self.assertEqual(self.release.evidence["backup"]["attempt"], 2)
        self.assertFalse(any(call.args[0].startswith("/releases/") for call in self.release.github.call_args_list))

    def test_accepts_lightweight_rc_and_rechecks_tag_object(self):
        fixture = self.github_fixtures()[f"/git/ref/tags/{TAG}"]
        fixture["object"] = {"type": "commit", "sha": SHA}
        self.release.gates()
        self.assertEqual(self.release.evidence["tag_object"], SHA)
        fixture["object"] = {"type": "tag", "sha": OLD}
        with self.assertRaisesRegex(cd.Stop, "objeto del tag"):
            self.release.candidate_tag()

    def test_rejects_stable_and_invalid_candidate_tags(self):
        for tag in ("v1.0.0", "v1.0.0-beta.1", "v1.0.0-rc.0", "v1.0.0-rc.01"):
            with self.subTest(tag=tag), self.assertRaisesRegex(cd.Stop, "versión estable"):
                cd.Release({**self.env, "CD_TAG": tag})

    def test_requires_independent_review_and_explicit_main_policy(self):
        cases = [
            ("/environments/production-cd", "protection_rules", [], "revisores"),
            ("/environments/production-cd/deployment-branch-policies", "total_count", 2, "únicamente"),
        ]
        for path, key, value, reason in cases:
            with self.subTest(path=path):
                self.github_fixtures()[path][key] = value
                with self.assertRaisesRegex(cd.Stop, reason):
                    self.release.gates()

    def test_requires_approval_for_this_environment_and_actor(self):
        for review in [
            [],
            [{"state": "approved", "user": {"login": "despachador"},
              "environments": [{"id": 600, "name": "production-cd"}]}],
            [{"state": "approved", "user": {"login": "revisor"},
              "environments": [{"id": 601, "name": "otro"}]}],
        ]:
            with self.subTest(review=review):
                self.github_fixtures()["/actions/runs/42/approvals"] = review
                with self.assertRaisesRegex(cd.Stop, "aprobación independiente"):
                    self.release.gates()

    def test_blocks_moved_main_and_tag_mismatch(self):
        for path, field, replacement in [
            ("/branches/main", "commit", {"sha": OLD}),
            (f"/git/tags/{OLD}", "object", {"type": "commit", "sha": OLD}),
        ]:
            with self.subTest(path=path):
                self.github_fixtures()[path][field] = replacement
                with self.assertRaises(cd.Stop):
                    self.release.gates()

    def test_blocks_latest_failed_ci_and_missing_required_jobs(self):
        data = self.github_fixtures()
        run = data["/actions/workflows/ci.yml/runs"]["workflow_runs"][0]
        run["conclusion"] = "failure"
        with self.assertRaisesRegex(cd.Stop, "CI"):
            self.release.gates()
        run["conclusion"] = "success"
        data["/actions/runs/19/attempts/1/jobs"]["jobs"].pop()
        with self.assertRaisesRegex(cd.Stop, "trabajos"):
            self.release.gates()

    def test_blocks_stale_or_scheduled_backup_and_failed_r2_step(self):
        self.github_fixtures()["/actions/runs/25/attempts/2/jobs"]["jobs"][0]["started_at"] = "2026-12-03T03:00:00Z"
        with self.assertRaisesRegex(cd.Stop, "precede a la suspensión"):
            self.release.gates()
        self.github_fixtures()["/actions/runs/25"]["event"] = "schedule"
        with self.assertRaisesRegex(cd.Stop, "respaldo"):
            self.release.gates()
        self.github_fixtures()["/actions/runs/25/attempts/2/jobs"]["jobs"][0]["steps"] = []
        with self.assertRaisesRegex(cd.Stop, "_SUCCESS"):
            self.release.gates()

    def test_blocks_expired_window_without_network(self):
        with patch.object(cd, "now", return_value=datetime(2026, 12, 3, 4, 16, tzinfo=timezone.utc)):
            with self.assertRaisesRegex(cd.Stop, "Venció"):
                self.release.gates()
        self.network.assert_not_called()

    def test_blocks_enabled_provider_automations_or_missing_predeploy(self):
        service, project = self.provider_fixtures()
        self.release.providers()
        service["autoDeployTrigger"] = "checksPass"
        with self.assertRaisesRegex(cd.Stop, "Auto-Deploy"):
            self.release.providers()
        service["autoDeployTrigger"] = "off"
        project["source"]["config"]["production_deployments_enabled"] = True
        with self.assertRaisesRegex(cd.Stop, "Pages"):
            self.release.providers()
        project["source"]["config"]["production_deployments_enabled"] = False
        service["serviceDetails"]["envSpecificDetails"].clear()
        with self.assertRaisesRegex(cd.Stop, "Pre-Deploy"):
            self.release.providers()

    def test_blocks_unavailable_or_disabled_maintenance(self):
        service, _ = self.provider_fixtures()
        details = service["serviceDetails"]
        details["maintenanceMode"]["enabled"] = False
        with self.assertRaisesRegex(cd.Stop, "mantenimiento"):
            self.release.maintenance(details)
        details["maintenanceMode"]["enabled"] = True
        self.http.return_value.call.return_value.expect.return_value.json.return_value = {"status": "unavailable"}
        with self.assertRaisesRegex(cd.Stop, "mantenimiento"):
            self.release.maintenance(details)

    def test_blocks_inflight_on_either_provider_and_duplicate_sha(self):
        for render_items, pages_items, reason in [
            ([render(status="pre_deploy_in_progress")], [], "Render tiene"),
            ([render()], [{**pages(), "latest_stage": {"name": "build", "status": "active"}}], "Pages tiene"),
            ([render(), render(SHA, RENDER_ID, "build_failed")], [], "SHA ya tiene"),
            ([render()], [pages(SHA, PAGES_ID)], "SHA ya tiene"),
        ]:
            with self.subTest(reason=reason):
                self.provider_fixtures()
                self.release.render_history = MagicMock(return_value=render_items)
                self.release.pages_history = MagicMock(return_value=pages_items)
                with self.assertRaisesRegex(cd.Stop, reason):
                    self.release.preflight()
                self.process.assert_not_called()

    def test_requires_render_id_and_sha_and_success(self):
        for item in [render(OLD, RENDER_ID), render(SHA, "dep-foreign"), render(SHA, RENDER_ID, "pre_deploy_failed")]:
            with self.subTest(item=item):
                self.release.render = MagicMock(return_value=item)
                with self.assertRaises(cd.Stop):
                    self.release.render_ready(RENDER_ID)

    def test_render_accepts_empty_202_and_checks_fallback_history(self):
        # Exercise the real transport using a mocked connection.
        with patch.object(cd.http.client, "HTTPSConnection") as connection:
            response = connection.return_value.getresponse.return_value
            response.status = 202
            self.assertIsNone(REQUEST(cd.RENDER, "/v1/services/srv-test/deploys", "fixture", {"commitId": SHA}))
            response.read.assert_not_called()
        self.release.render_history = MagicMock(return_value=[])
        self.assertIsNone(self.release.queued_render_id())
        queued = {**render(SHA, RENDER_ID, "queued"), "trigger": "api"}
        self.release.render_history.return_value = [queued]
        self.assertEqual(self.release.queued_render_id(), RENDER_ID)
        self.release.render_history.return_value = [{**queued, "trigger": "manual"}]
        with self.assertRaisesRegex(cd.Stop, "otro disparador"):
            self.release.queued_render_id()
        self.release.render_history.return_value = [queued, {**queued, "id": "dep-copy"}]
        with self.assertRaisesRegex(cd.Stop, "más de un intento"):
            self.release.queued_render_id()

    def test_selects_the_canonical_pages_id_and_rejects_ambiguous_publish(self):
        new = pages(SHA, PAGES_ID, commit_message="Acadex CD 42")
        self.release.pages_history = MagicMock(return_value=[new])
        self.release.pages = MagicMock(return_value={"canonical_deployment": pages()})
        self.assertIsNone(self.release.pages_ready("Acadex CD 42"))
        self.release.pages.return_value = {"canonical_deployment": new}
        self.assertEqual(self.release.pages_ready("Acadex CD 42"), PAGES_ID)
        self.release.pages_history.return_value = [new, copy.deepcopy(new)]
        with self.assertRaisesRegex(cd.Stop, "más de una"):
            self.release.pages_ready("Acadex CD 42")

    def test_active_rejects_a_duplicate_from_wrangler_after_confirmation(self):
        new = pages(SHA, PAGES_ID, commit_message="Acadex CD 42")
        self.release.pages = MagicMock(return_value={"canonical_deployment": new})
        self.release.render_history = MagicMock(return_value=[render(SHA, RENDER_ID)])
        self.release.pages_history = MagicMock(return_value=[new])
        self.release.evidence.update(render_id=RENDER_ID, pages_id=PAGES_ID)
        self.release.active()
        self.release.pages_history.return_value = [new, {**new, "id": OLD_PAGES}]
        with self.assertRaisesRegex(cd.Stop, "intentos adicionales"):
            self.release.active()

    def test_waits_for_queued_render_before_pages_and_records_effective_ids(self):
        service, project = self.provider_fixtures()
        self.github_fixtures()
        trace = []
        new_pages = pages(SHA, PAGES_ID, commit_message="Acadex CD 42")

        def request_render(suffix="", payload=None):
            if payload:
                self.assertEqual(payload, {"commitId": SHA})
                trace.append("Render POST")
                return None
            if suffix.startswith("/deploys?"):
                return [{"deploy": {**render(SHA, RENDER_ID), "trigger": "api"} if trace else render()}]
            if suffix.startswith("/deploys/"):
                trace.append("Render live")
                return render(SHA, RENDER_ID)
            return service

        def request_pages(suffix=""):
            if suffix:
                return [new_pages] if "Pages deploy" in trace else [pages()]
            return {**project, "canonical_deployment": new_pages} if "Pages deploy" in trace else project

        self.release.render = request_render
        self.release.pages = request_pages
        self.release.publish_pages = lambda marker: trace.append("Pages deploy")
        original = Path.cwd()
        try:
            os.chdir(self.directory)
            for filename in ("frontend/dist/index.html", "frontend/functions/_middleware.js"):
                path = Path(filename)
                path.parent.mkdir(parents=True, exist_ok=True)
                path.touch()
            routes = Path("frontend/dist/_routes.json")
            routes.write_text(json.dumps({"version": 1, "include": ["/*"], "exclude": []}), encoding="utf-8")
            with patch.object(cd.subprocess, "check_output", side_effect=[SHA, ""]):
                with self.assertRaisesRegex(cd.Stop, "aviso estático"):
                    self.release.deploy()
            self.assertEqual(trace, [])
            routes.write_text(json.dumps({"version": 1, "include": ["/*"], "exclude": ["/maintenance/"]}), encoding="utf-8")
            self.release.github.reset_mock()
            with patch.object(cd.subprocess, "check_output", side_effect=[SHA, ""]):
                self.release.deploy()
            self.assertEqual(json.loads(Path("frontend/dist/acadex-release.json").read_text(encoding="utf-8")),
                             {"sha": SHA, "run_id": "42"})
        finally:
            os.chdir(original)
        self.assertEqual(trace, ["Render POST", "Render live", "Pages deploy"])
        self.assertEqual(sum(call.args[0] == f"/git/ref/tags/{TAG}"
                             for call in self.release.github.call_args_list), 3)
        evidence = json.loads(self.release.state.read_text(encoding="utf-8"))
        self.assertEqual((evidence["render_id"], evidence["pages_id"]), (RENDER_ID, PAGES_ID))
        self.assertNotIn("synthetic.secret", json.dumps(evidence))

    def test_smoke_requires_deployed_marker_and_propagates_a_critical_failure(self):
        service, _ = self.provider_fixtures()
        self.release.active = MagicMock()
        self.release.evidence["phase"] = "publicacion_verificada_mantenimiento_activo"
        service["serviceDetails"]["maintenanceMode"]["enabled"] = False
        public = self.http.return_value.call.return_value.expect.return_value
        public.json.return_value = {"sha": OLD, "run_id": "42"}
        with self.assertRaisesRegex(cd.Stop, "frontend público"):
            self.release.smoke()
        self.process.assert_not_called()
        self.release.evidence["phase"] = "publicacion_verificada_mantenimiento_activo"
        public.json.return_value = {"sha": SHA, "run_id": "42"}
        self.process.side_effect = None
        self.process.return_value = SimpleNamespace(returncode=1)
        with self.assertRaisesRegex(cd.Stop, "Smoke crítico incompleto"):
            self.release.smoke()
        self.assertEqual(self.release.evidence["smoke_exit_code"], 1)
        self.assertEqual(self.process.call_args.args[0][2:5], ["-m", "tools.smoke", "production"])
