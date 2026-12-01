// The findings one rule reports on the copy, split by whether the file is generated
export interface RuleFindings {
  code: string;
  generated: number;
  handWritten: number;
}
