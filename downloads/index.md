# Downloads | Apache APISIX

Download official Apache APISIX source releases, verify their signatures, and find archived versions.

Apache APISIX releases

[ASF source 3.21.0](https://www.apache.org/dyn/closer.cgi/apisix/3.21.0/apache-apisix-3.21.0-src.tgz)

[Installation guide](https://apisix.apache.org/docs/apisix/installation-guide/)

[Verify a release](https://apisix.apache.org/downloads/#verify)

[Archives](https://apisix.apache.org/downloads/#history)

## Current releases

Release artifacts are distributed through Apache mirrors. Each source archive includes detached signatures and SHA-512 checksums.

### [APISIX®](https://github.com/apache/apisix)

A dynamic, real-time, high-performance API gateway.

[GitHub · 17500](https://github.com/apache/apisix)

[Issues · 336](https://github.com/apache/apisix/issues)

[Changelog](https://github.com/apache/apisix/blob/master/CHANGELOG.md)

Latest project version · 3.21.0

Release date · 2026-11-19

### 3.21.0 current

[Docker Hub](https://hub.docker.com/r/apache/apisix)

[ASF source 3.21.0](https://www.apache.org/dyn/closer.cgi/apisix/3.21.0/apache-apisix-3.21.0-src.tgz)

[ASC](https://downloads.apache.org/apisix/3.21.0/apache-apisix-3.21.0-src.tgz.asc)

[SHA512](https://downloads.apache.org/apisix/3.21.0/apache-apisix-3.21.0-src.tgz.sha512)

### [APISIX® Ingress Controller](https://github.com/apache/apisix-ingress-controller)

APISIX Ingress Controller for Kubernetes.

[GitHub · 1154](https://github.com/apache/apisix-ingress-controller)

[Issues · 32](https://github.com/apache/apisix-ingress-controller/issues)

[Changelog](https://github.com/apache/apisix-ingress-controller/blob/master/CHANGELOG.md)

Latest project version · 2.3.0

Release date · 2026-12-22

### Download

[Docker Hub](https://hub.docker.com/r/apache/apisix-ingress-controller)

[ASF source 2.3.0](https://www.apache.org/dyn/closer.cgi/apisix/ingress-controller/2.3.0/apache-apisix-ingress-controller-2.3.0-src.tgz)

[ASC](https://downloads.apache.org/apisix/ingress-controller/2.3.0/apache-apisix-ingress-controller-2.3.0-src.tgz.asc)

[SHA512](https://downloads.apache.org/apisix/ingress-controller/2.3.0/apache-apisix-ingress-controller-2.3.0-src.tgz.sha512)

### [APISIX® Java Plugin Runner](https://github.com/apache/apisix-java-plugin-runner)

Runs Apache APISIX plugins written in Java. Implemented as a sidecar that accompanies Apache APISIX.

[GitHub · 151](https://github.com/apache/apisix-java-plugin-runner)

[Issues · 80](https://github.com/apache/apisix-java-plugin-runner/issues)

[Changelog](https://github.com/apache/apisix-java-plugin-runner/blob/main/CHANGELOG.md)

Latest project version · 0.4.0

Release date · 2022-11-11

### Download

[ASF source 0.4.0](https://www.apache.org/dyn/closer.cgi/apisix/java-plugin-runner/0.4.0/apisix-java-plugin-runner-0.4.0-src.tgz)

[ASC](https://downloads.apache.org/apisix/java-plugin-runner/0.4.0/apisix-java-plugin-runner-0.4.0-src.tgz.asc)

[SHA512](https://downloads.apache.org/apisix/java-plugin-runner/0.4.0/apisix-java-plugin-runner-0.4.0-src.tgz.sha512)

### [APISIX® Go Plugin Runner](https://github.com/apache/apisix-go-plugin-runner)

Runs Apache APISIX plugins written in Go. Implemented as a sidecar that accompanies Apache APISIX.

[GitHub · 199](https://github.com/apache/apisix-go-plugin-runner)

[Issues · 35](https://github.com/apache/apisix-go-plugin-runner/issues)

[Changelog](https://github.com/apache/apisix-go-plugin-runner/blob/master/CHANGELOG.md)

Latest project version · 0.5.0

Release date · 2022-11-10

### Download

[ASF source 0.5.0](https://www.apache.org/dyn/closer.cgi/apisix/go-plugin-runner/0.5.0/apisix-go-plugin-runner-0.5.0-src.tgz)

[ASC](https://downloads.apache.org/apisix/go-plugin-runner/0.5.0/apisix-go-plugin-runner-0.5.0-src.tgz.asc)

[SHA512](https://downloads.apache.org/apisix/go-plugin-runner/0.5.0/apisix-go-plugin-runner-0.5.0-src.tgz.sha512)

### [APISIX® Python Plugin Runner](https://github.com/apache/apisix-python-plugin-runner)

Runs Apache APISIX plugins written in Python. Implemented as a sidecar that accompanies Apache APISIX.

[GitHub · 42](https://github.com/apache/apisix-python-plugin-runner)

[Issues · 18](https://github.com/apache/apisix-python-plugin-runner/issues)

[Changelog](https://github.com/apache/apisix-python-plugin-runner/blob/master/CHANGELOG.md)

Latest project version · 0.2.0

Release date · 2022-03-04

### Download

[ASF source 0.2.0](https://www.apache.org/dyn/closer.cgi/apisix/python-plugin-runner/0.2.0/apisix-python-plugin-runner-0.2.0-src.tgz)

[ASC](https://downloads.apache.org/apisix/python-plugin-runner/0.2.0/apisix-python-plugin-runner-0.2.0-src.tgz.asc)

[SHA512](https://downloads.apache.org/apisix/python-plugin-runner/0.2.0/apisix-python-plugin-runner-0.2.0-src.tgz.sha512)

## Historical versions

Find previous APISIX releases in the Apache archive. Releases from the incubation period are kept in a separate archive.

[APISIX archive](https://archive.apache.org/dist/apisix/) [Incubating archive](https://archive.apache.org/dist/incubator/apisix/)

## Verify a release

Download the KEYS file and the matching ASC signature from the main Apache distribution directory, then verify the source archive before installing it.

[Download Apache APISIX KEYS](https://downloads.apache.org/apisix/KEYS)

Import the signing keys

```
gpg --import KEYS

# or
pgpk -a KEYS

# or
pgp -ka KEYS
```

Verify a source archive

```
gpg --verify apache-apisix-3.21.0-src.tgz.asc apache-apisix-3.21.0-src.tgz

# or
pgpv apache-apisix-3.21.0-src.tgz.asc apache-apisix-3.21.0-src.tgz
```
