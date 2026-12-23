"""Tests for the deployment check. Addresses are fictive."""

import io
import json
import tempfile
import unittest
import urllib.error
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path
from unittest.mock import patch

from check_deploy import (
    fetch_deployed,
    main,
    problems_after,
    problems_before,
    wait_for_deploy,
)

SITE = "https://app.example.com"


def build(version="0.1.0", schema=2, mode="preproduction"):
    return {"version": version, "schemaVersion": schema, "mode": mode}


def opener(payload=None, code=None):
    def open_url(request, timeout):
        assert request.full_url == f"{SITE}/version.json"
        if code:
            raise urllib.error.HTTPError(
                request.full_url, code, "x", {}, io.BytesIO()
            )
        return io.BytesIO(json.dumps(payload).encode())

    return open_url


class BeforeTest(unittest.TestCase):
    def test_allows_a_first_deployment(self):
        self.assertEqual(problems_before(build(), None, "preproduction"), [])

    def test_allows_the_same_or_a_newer_schema(self):
        for online in (1, 2):
            with self.subTest(online=online):
                found = problems_before(
                    build(), build(schema=online), "preproduction"
                )
                self.assertEqual(found, [])

    def test_refuses_an_older_schema(self):
        found = problems_before(
            build(schema=1), build(schema=2), "preproduction"
        )
        self.assertEqual(len(found), 1)
        self.assertIn("older", found[0])

    def test_refuses_a_build_made_for_another_environment(self):
        found = problems_before(
            build(mode="production"), None, "preproduction"
        )
        self.assertEqual(len(found), 1)

    def test_refuses_an_address_that_serves_another_environment(self):
        online = build(mode="production")
        found = problems_before(build(), online, "preproduction")
        self.assertEqual(len(found), 1)
        self.assertIn("serves production", found[0])

    def test_accepts_an_older_site_without_a_mode(self):
        online = {"version": "0.0.1", "schemaVersion": 1}
        self.assertEqual(problems_before(build(), online, "preproduction"), [])


class AfterTest(unittest.TestCase):
    def test_accepts_the_build_that_was_deployed(self):
        self.assertEqual(problems_after(build(), build()), [])

    def test_names_every_difference(self):
        found = problems_after(
            build(), build(version="0.0.9", mode="production")
        )
        self.assertEqual(len(found), 2)

    def test_refuses_an_address_without_version_file(self):
        self.assertEqual(len(problems_after(build(), None)), 1)

    def test_waits_until_the_new_version_is_online(self):
        answers = [build(version="old"), build(version="old"), build()]
        pauses = []
        found = wait_for_deploy(
            SITE, build(), lambda site: answers.pop(0), pauses.append
        )
        self.assertEqual(found, [])
        self.assertEqual(len(pauses), 2)

    def test_gives_up_after_the_last_attempt(self):
        pauses = []
        found = wait_for_deploy(
            SITE, build(), lambda site: None, pauses.append
        )
        self.assertEqual(len(found), 1)
        self.assertEqual(len(pauses), 5)

    def test_reports_an_address_that_cannot_be_read(self):
        def broken(site):
            raise urllib.error.URLError("down")

        found = wait_for_deploy(SITE, build(), broken, lambda seconds: None)
        self.assertIn("cannot be read", found[0])


class FetchTest(unittest.TestCase):
    def test_reads_the_version_file(self):
        self.assertEqual(fetch_deployed(SITE, opener(build())), build())
        self.assertEqual(fetch_deployed(SITE + "/", opener(build())), build())

    def test_treats_a_missing_file_as_a_first_deployment(self):
        self.assertIsNone(fetch_deployed(SITE, opener(code=404)))

    def test_does_not_hide_a_server_error(self):
        with self.assertRaises(urllib.error.HTTPError) as caught:
            fetch_deployed(SITE, opener(code=500))
        caught.exception.close()

    def test_refuses_an_address_without_https(self):
        with self.assertRaises(ValueError):
            fetch_deployed("http://app.example.com", opener(build()))


class CommandTest(unittest.TestCase):
    def run_main(self, step, built, online):
        with tempfile.TemporaryDirectory() as folder:
            Path(folder, "version.json").write_text(json.dumps(built))
            arguments = [step, "--mode", "preproduction", "--url", SITE]
            with patch("check_deploy.fetch_deployed", return_value=online):
                with patch("check_deploy.time.sleep"):
                    with (
                        redirect_stderr(io.StringIO()),
                        redirect_stdout(io.StringIO()),
                    ):
                        return main([*arguments, "--dist", folder])

    def test_allows_a_deployment_that_passes_the_check(self):
        self.assertEqual(self.run_main("before", build(), build()), 0)
        self.assertEqual(self.run_main("after", build(), build()), 0)

    def test_stops_a_build_made_for_another_environment(self):
        self.assertEqual(
            self.run_main("before", build(mode="production"), None), 1
        )

    def test_stops_when_the_site_does_not_serve_the_new_build(self):
        self.assertEqual(
            self.run_main("after", build(), build(version="old")), 1
        )

    def test_refuses_an_address_without_https_before_any_request(self):
        with tempfile.TemporaryDirectory() as folder:
            Path(folder, "version.json").write_text(json.dumps(build()))
            arguments = [
                "before",
                "--mode",
                "preproduction",
                "--url",
                "http://x",
            ]
            with self.assertRaises(ValueError):
                main([*arguments, "--dist", folder])


if __name__ == "__main__":
    unittest.main()
