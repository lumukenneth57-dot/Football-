export interface Team {
  name: string;
  form: string[]; // ['W', 'D', 'L', ...]
  keyPlayers: string[];
}

export interface Match {
  id: string;
  homeTeam: string;
  awayTeam: string;
  homeLogo?: string;
  awayLogo?: string;
  date: string;
  league: string;
}

export interface Prediction {
  matchId: string;
  outcome: 'HOME_WIN' | 'AWAY_WIN' | 'DRAW';
  scoreline: string;
  confidence: number; // 0-100
  analysis: string;
  probabilities: {
    home: number;
    draw: number;
    away: number;
  };
  homeLogo?: string;
  awayLogo?: string;
  sources?: { uri: string; title: string }[];
}
