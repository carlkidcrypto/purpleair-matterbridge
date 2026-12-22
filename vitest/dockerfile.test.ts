import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("docker/Dockerfile", () => {
  const dockerfile = readFileSync(resolve(process.cwd(), "docker/Dockerfile"), "utf-8");

  it("installs uv-managed Python outside the /data VOLUME so runtime mounts cannot shadow python3", () => {
    expect(dockerfile).toMatch(/UV_PYTHON_INSTALL_DIR=\/opt\/uv-python/);
    expect(dockerfile).toContain("/opt/uv-python");
    expect(dockerfile).toContain("readlink -f /opt/logger-venv/bin/python3");
  });
});
