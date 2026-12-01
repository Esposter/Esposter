// One finding of the lint run over the copy: the rule code it reports under, the file and the message
export interface LintDiagnostic {
  code: string;
  filename: string;
  message: string;
}
