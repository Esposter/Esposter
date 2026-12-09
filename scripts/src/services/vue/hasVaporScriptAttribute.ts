// A component's `<script>` block that names `vapor` as an attribute, such as `<script setup vapor>`. That is the per-file
// Vapor marker, which this repository never writes: Vapor is switched by an option on the package or the app, so a file
// carrying the marker would compile differently from every other file of its package. Only the opening tag is read, and
// an attribute such as `data-vapor` is not the marker.
const VAPOR_SCRIPT_ATTRIBUTE_PATTERN = /<script\s[^>]*?\svapor(?=[\s/>=])/u;

export const hasVaporScriptAttribute = (source: string): boolean => VAPOR_SCRIPT_ATTRIBUTE_PATTERN.test(source);
