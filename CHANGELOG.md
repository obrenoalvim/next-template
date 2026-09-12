# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Fixed

- Add `.gitattributes` to pin LF line endings. Without it, a Windows clone with the common `core.autocrlf=true` default checks every file out as CRLF, which makes `npm run format:check` (a CI gate) fail across nearly the whole repo on first run.
