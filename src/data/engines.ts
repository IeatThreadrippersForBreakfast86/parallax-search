export type CategoryId = 'web' | 'private' | 'research' | 'community';

export interface Engine {
  id: string;
  name: string;
  description: string;
  category: CategoryId;
  domain: string;
  logo: string;
  tint: string;
  buildUrl: (query: string) => string;
}

export interface Preset {
  id: string;
  name: string;
  engines: string[];
}

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'web', label: 'Web' },
  { id: 'private', label: 'Private' },
  { id: 'research', label: 'Research' },
  { id: 'community', label: 'Community' },
];

export const CATEGORY_KICKERS: Record<CategoryId, string> = {
  web: 'General web',
  private: 'Private & independent',
  research: 'Research & reference',
  community: 'Community & code',
};

const enc = encodeURIComponent;

export const ENGINES: Engine[] = [
  // General web
  {
    id: 'google',
    name: 'Google',
    description: 'Broad, fast, and hard to beat for everyday answers.',
    category: 'web',
    domain: 'google.com',
    logo: 'google.png',
    tint: '#fff5ea',
    buildUrl: (q) => `https://www.google.com/search?q=${enc(q)}`,
  },
  {
    id: 'bing',
    name: 'Bing',
    description: "Microsoft's index, strong on shopping, news, and images.",
    category: 'web',
    domain: 'bing.com',
    logo: 'bing.png',
    tint: '#e4f4ef',
    buildUrl: (q) => `https://www.bing.com/search?q=${enc(q)}`,
  },
  {
    id: 'yahoo',
    name: 'Yahoo',
    description: 'The classic portal, mixing search with news and mail.',
    category: 'web',
    domain: 'search.yahoo.com',
    logo: 'yahoo.png',
    tint: '#efe9ff',
    buildUrl: (q) => `https://search.yahoo.com/search?p=${enc(q)}`,
  },
  {
    id: 'kagi',
    name: 'Kagi',
    description: 'Ad-free, paid search built for quality and control.',
    category: 'web',
    domain: 'kagi.com',
    logo: 'kagi.png',
    tint: '#fff0e4',
    buildUrl: (q) => `https://kagi.com/search?q=${enc(q)}`,
  },

  // Private & independent
  {
    id: 'duckduckgo',
    name: 'DuckDuckGo',
    description: 'Private by default. No search history saved.',
    category: 'private',
    domain: 'duckduckgo.com',
    logo: 'duckduckgo.png',
    tint: '#ffe8d4',
    buildUrl: (q) => `https://duckduckgo.com/?q=${enc(q)}`,
  },
  {
    id: 'brave',
    name: 'Brave Search',
    description: 'An independent index with privacy built in.',
    category: 'private',
    domain: 'search.brave.com',
    logo: 'brave.png',
    tint: '#ffe9df',
    buildUrl: (q) => `https://search.brave.com/search?q=${enc(q)}`,
  },
  {
    id: 'startpage',
    name: 'Startpage',
    description: 'Google results through a no-tracking filter.',
    category: 'private',
    domain: 'startpage.com',
    logo: 'startpage.png',
    tint: '#e6f0ff',
    buildUrl: (q) => `https://www.startpage.com/sp/search?query=${enc(q)}`,
  },
  {
    id: 'ecosia',
    name: 'Ecosia',
    description: 'Climate-focused search that funds tree planting.',
    category: 'private',
    domain: 'ecosia.org',
    logo: 'ecosia.png',
    tint: '#e5f4dc',
    buildUrl: (q) => `https://www.ecosia.org/search?q=${enc(q)}`,
  },
  {
    id: 'qwant',
    name: 'Qwant',
    description: 'European privacy engine with no ad profiling.',
    category: 'private',
    domain: 'qwant.com',
    logo: 'qwant.png',
    tint: '#e6e9ff',
    buildUrl: (q) => `https://www.qwant.com/?q=${enc(q)}`,
  },
  {
    id: 'mojeek',
    name: 'Mojeek',
    description: 'An independent UK crawler with its own index.',
    category: 'private',
    domain: 'mojeek.com',
    logo: 'mojeek.png',
    tint: '#fff2c9',
    buildUrl: (q) => `https://www.mojeek.com/search?q=${enc(q)}`,
  },

  // Research & reference
  {
    id: 'wikipedia',
    name: 'Wikipedia',
    description: 'The free encyclopedia for background and sources.',
    category: 'research',
    domain: 'en.wikipedia.org',
    logo: 'wikipedia.png',
    tint: '#f0efeb',
    buildUrl: (q) => `https://en.wikipedia.org/w/index.php?search=${enc(q)}`,
  },
  {
    id: 'scholar',
    name: 'Google Scholar',
    description: 'Papers, theses, books, and citation counts.',
    category: 'research',
    domain: 'scholar.google.com',
    logo: 'scholar.png',
    tint: '#e4eefc',
    buildUrl: (q) => `https://scholar.google.com/scholar?q=${enc(q)}`,
  },
  {
    id: 'arxiv',
    name: 'arXiv',
    description: 'Open-access research preprints in science and math.',
    category: 'research',
    domain: 'arxiv.org',
    logo: 'arxiv.png',
    tint: '#fde8e6',
    buildUrl: (q) => `https://arxiv.org/search/?query=${enc(q)}&searchtype=all`,
  },
  {
    id: 'semanticscholar',
    name: 'Semantic Scholar',
    description: 'AI-assisted search across academic papers.',
    category: 'research',
    domain: 'semanticscholar.org',
    logo: 'semanticscholar.png',
    tint: '#e3edfb',
    buildUrl: (q) => `https://www.semanticscholar.org/search?q=${enc(q)}`,
  },
  {
    id: 'wolframalpha',
    name: 'WolframAlpha',
    description: 'Computed answers for math, science, and data.',
    category: 'research',
    domain: 'wolframalpha.com',
    logo: 'wolframalpha.png',
    tint: '#fde9d6',
    buildUrl: (q) => `https://www.wolframalpha.com/input?i=${enc(q)}`,
  },
  {
    id: 'youtube',
    name: 'YouTube',
    description: 'Talks, tutorials, and videos on every topic.',
    category: 'research',
    domain: 'youtube.com',
    logo: 'youtube.png',
    tint: '#ffe7e5',
    buildUrl: (q) => `https://www.youtube.com/results?search_query=${enc(q)}`,
  },

  // Community & code
  {
    id: 'reddit',
    name: 'Reddit',
    description: 'First-hand answers and niche community know-how.',
    category: 'community',
    domain: 'reddit.com',
    logo: 'reddit.png',
    tint: '#ffe6d8',
    buildUrl: (q) => `https://www.reddit.com/search/?q=${enc(q)}`,
  },
  {
    id: 'hackernews',
    name: 'Hacker News',
    description: 'Tech stories and startup debates, searchable.',
    category: 'community',
    domain: 'hn.algolia.com',
    logo: 'hackernews.svg',
    tint: '#ffe5d0',
    buildUrl: (q) => `https://hn.algolia.com/?q=${enc(q)}`,
  },
  {
    id: 'github',
    name: 'GitHub',
    description: 'Repositories, code, issues, and open-source projects.',
    category: 'community',
    domain: 'github.com',
    logo: 'github.png',
    tint: '#ecebef',
    buildUrl: (q) => `https://github.com/search?q=${enc(q)}&type=repositories`,
  },
  {
    id: 'stackoverflow',
    name: 'Stack Overflow',
    description: 'Practical answers to programming questions.',
    category: 'community',
    domain: 'stackoverflow.com',
    logo: 'stackoverflow.png',
    tint: '#ffeedf',
    buildUrl: (q) => `https://stackoverflow.com/search?q=${enc(q)}`,
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    description: 'An AI answer engine that cites its sources.',
    category: 'community',
    domain: 'perplexity.ai',
    logo: 'perplexity.png',
    tint: '#e0f3f0',
    buildUrl: (q) => `https://www.perplexity.ai/search?q=${enc(q)}`,
  },
];

export const DEFAULT_ENGINE_IDS: string[] = [
  'google',
  'bing',
  'duckduckgo',
  'brave',
];

export const PRESETS: Preset[] = [
  {
    id: 'everyday',
    name: 'Everyday four',
    engines: ['google', 'bing', 'duckduckgo', 'brave'],
  },
  {
    id: 'private',
    name: 'Privacy first',
    engines: ['duckduckgo', 'brave', 'startpage', 'ecosia', 'qwant', 'mojeek'],
  },
  {
    id: 'research',
    name: 'Deep research',
    engines: [
      'google',
      'wikipedia',
      'scholar',
      'arxiv',
      'semanticscholar',
      'wolframalpha',
    ],
  },
  {
    id: 'builders',
    name: 'Builders',
    engines: ['google', 'github', 'stackoverflow', 'hackernews', 'reddit'],
  },
];

export const SUGGESTIONS: string[] = [
  'best coffee in Oslo',
  'how do black holes form',
  'CSS container queries',
];
