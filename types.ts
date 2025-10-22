
export type InputType = 'text' | 'pdf' | 'url';

export interface SummaryResult {
  title: string;
  topic: string;
  research_question: string;
  methods: string;
  results: string;
  key_takeaways: string[];
}
