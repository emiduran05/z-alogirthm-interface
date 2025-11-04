class TrieNode {
  _children: Record<string, TrieNode>;
  _end_of_word: boolean;
  _frequency: number;

  constructor() {
    this._children = {};
    this._end_of_word = false;
    this._frequency = 0;
  }
}

function dfs(start_node: TrieNode, prefix: string): [string, number][] {
  const palabras: [string, number][] = [];
  const frontier: [TrieNode, string][] = [];
  frontier.push([start_node, prefix]);

  while (frontier.length > 0) {
    const [nodo, palabra_actual] = frontier.pop()!;

    if (nodo._end_of_word) {
      palabras.push([palabra_actual, nodo._frequency]);
    }

    for (const char in nodo._children) {
      frontier.push([nodo._children[char], palabra_actual + char]);
    }
  }

  return palabras;
}

export class Trie {
  _root: TrieNode;

  constructor() {
    this._root = new TrieNode();
  }

  insert(word: string): void {
    let current = this._root;
    for (const c of word) {
      if (!current._children[c]) {
        current._children[c] = new TrieNode();
      }
      current = current._children[c];
    }
    current._end_of_word = true;
    current._frequency += 1;
  }

  insert_text(text: string): void {
    const words = text.split(/\s+/);
    for (const word of words) {
      this.insert(word);
    }
  }

  search(word: string): boolean {
    let current = this._root;
    for (const c of word) {
      if (!current._children[c]) return false;
      current = current._children[c];
    }
    return current._end_of_word;
  }

  starts_width(prefix: string): boolean {
    let current = this._root;
    for (const c of prefix) {
      if (!current._children[c]) return false;
      current = current._children[c];
    }
    return true;
  }

  autocomplete(prefix: string): { results: [string, number][], tiempo: number } {
  const inicio = performance.now();

  let current = this._root;
  for (const c of prefix) {
    if (!current._children[c]) return { results: [], tiempo: 0 };
    current = current._children[c];
  }

  const results = dfs(current, prefix);
  results.sort((a, b) => b[1] - a[1]);
  const top5 = results.slice(0, 5);

  const fin = performance.now();
  return { results: top5, tiempo: ((fin - inicio)).toFixed(6)};
}
}

