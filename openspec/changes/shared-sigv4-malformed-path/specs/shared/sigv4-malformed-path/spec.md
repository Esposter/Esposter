## ADDED Requirements

### Requirement: A path that does not decode is refused before any request is sent

The signer SHALL refuse a request whose path holds a malformed percent sequence with a typed error that names the path, before any request is sent.

#### Scenario: A bare percent sign in a path

- **GIVEN** a request to `https://bucket.example.com/100%`
- **WHEN** a caller sends it through the signed fetch
- **THEN** it rejects with the typed error, and no request reaches the network

#### Scenario: A well-formed path is signed as before

- **GIVEN** a request to a path whose percent sequences all decode, such as `/a%20b`
- **WHEN** a caller sends it through the signed fetch
- **THEN** it is signed and sent as it was before this change
