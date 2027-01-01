# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Security

- Resetting the password now ends every open session of the account.

### Fixed

- Auth errors show a translated message instead of the server's English text, and a network failure no longer leaves the submit button disabled.
- The reset link from the forgot password page opens the page in the user's locale.
- The notes table shows an error with a retry button when the notes fail to load.
- The database status shows as down when the health check request fails.
- The admin users table is fully translated.
- Add `.gitattributes` to pin LF line endings. Without it, a Windows clone with the common `core.autocrlf=true` default checks every file out as CRLF, which makes `npm run format:check` (a CI gate) fail across nearly the whole repo on first run.
