// A component's `<script>` block that names `vapor` as an attribute, such as `<script setup vapor>`, is the per-file
// Vapor marker. This repository never writes it: Vapor is switched by an option on the package or the app, so a file
// Carrying the marker would compile differently from every other file of its package. Only the opening tag is read,
// And an attribute such as `data-vapor` is not the marker.
const VAPOR_SCRIPT_ATTRIBUTE_REGEX = /<script\b[^>]*?\svapor(?=[\s/>=])/u;

export const checkVaporScriptAttribute = (source: string): boolean => VAPOR_SCRIPT_ATTRIBUTE_REGEX.test(source);
