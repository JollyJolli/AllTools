# Security policy

Please report vulnerabilities privately through the repository's GitHub security advisories. Do not include private user images in reports. This static application processes images locally and has no account or image-processing API.

Treat every image as untrusted. New decoders must validate signatures, dimensions and resource use; new metadata behavior must be verified, not assumed. SVG input is currently rejected because safe rasterization is not implemented. Do not add runtime third-party network requests, telemetry, secrets or persistent image storage.

Browsers and hosting providers may have their own security behavior. Ordinary static hosting requests can be logged; the app does not promise secure erasure of RAM.
