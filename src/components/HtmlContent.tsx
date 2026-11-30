import { ReactNode, useMemo, useState } from 'react';
import { View, Text, TextInput, Pressable, Modal, StyleSheet, TextStyle } from 'react-native';
import { Image } from 'expo-image';

/**
 * Small renderer for simple, trusted HTML such as FAQ answers:
 * paragraphs, line breaks, headings, bold, italic, underline, links, lists,
 * tables and images. Scripts and styles are skipped.
 * Nothing is ever executed.
 */

type Node = { tag: string; attrs: Record<string, string>; children: (Node | string)[] };

const VOID_TAGS = new Set(['br', 'hr', 'img', 'input', 'meta', 'link', 'source', 'col', 'wbr']);
const BLOCK_TAGS = new Set([
  'p', 'div', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'section', 'article',
  'blockquote', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'hr', 'img',
]);

const ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—',
  rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', bull: '•', copy: '©', reg: '®',
  trade: '™', rarr: '→', times: '×',
};

function decode(text: string) {
  return text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === '#') {
      const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return n >= 0 && n <= 0x10ffff ? String.fromCodePoint(n) : match;
    }
    return ENTITIES[code.toLowerCase()] ?? match;
  });
}

function parse(html: string): Node {
  const root: Node = { tag: 'root', attrs: {}, children: [] };
  const stack: Node[] = [root];
  const clean = html.replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1\s*>/gi, '');
  const tokens = clean.match(/<\/?[a-z](?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+|</gi) ?? [];

  for (const token of tokens) {
    const tagMatch = token.match(/^<(\/?)([a-z][a-z0-9-]*)/i);
    if (!tagMatch) {
      // Collapse source whitespace like a browser does (but keep &nbsp;)
      stack[stack.length - 1].children.push(decode(token.replace(/[ \t\r\n\f]+/g, ' ')));
      continue;
    }
    const tag = tagMatch[2].toLowerCase();
    if (tagMatch[1]) {
      for (let i = stack.length - 1; i > 0; i--) {
        if (stack[i].tag === tag) {
          stack.length = i;
          break;
        }
      }
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const m of token.matchAll(/\s(href|src|alt|width)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
      attrs[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4]);
    }
    const node: Node = { tag, attrs, children: [] };
    stack[stack.length - 1].children.push(node);
    if (!VOID_TAGS.has(tag) && !token.endsWith('/>')) stack.push(node);
  }
  return root;
}

function resolveUrl(href: string) {
  if (/^(https?:|mailto:|tel:)/i.test(href)) return href;
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return null; // block javascript:, data:, etc.
  return encodeURI(`https://www.esimify.me/${href.replace(/^\/+/, '')}`);
}

/** All elements with the given tag, at any depth. */
function findAll(node: Node, tag: string): Node[] {
  return node.children.flatMap((c) =>
    typeof c === 'string' ? [] : c.tag === tag ? [c] : findAll(c, tag),
  );
}

function textOf(node: Node | string): string {
  return typeof node === 'string' ? node : node.children.map(textOf).join('');
}

/** True when a block holds only images (plus spaces), so they can sit side by side. */
function isImageOnly(node: Node): boolean {
  if (node.tag === 'img') return true;
  const meaningful = node.children.filter((c) => typeof c !== 'string' || c.trim() !== '');
  return meaningful.length > 0 && meaningful.every((c) => typeof c !== 'string' && isImageOnly(c));
}

/** One screenshot. Keeps its real shape; tap to view it full screen. */
function Shot({ src, alt, single }: { src: string; alt?: string; single: boolean }) {
  const [ratio, setRatio] = useState(0.6);
  const [failed, setFailed] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const uri = resolveUrl(src);

  if (!uri || failed) return null;

  return (
    <View style={single ? styles.shotSingle : styles.shotHalf}>
      <Pressable
        onPress={() => setZoomed(true)}
        accessibilityRole="imagebutton"
        accessibilityLabel={alt || 'Screenshot, tap to enlarge'}
      >
        <Image
          source={{ uri }}
          style={[styles.shot, { aspectRatio: ratio }]}
          contentFit="contain"
          cachePolicy="memory-disk"
          onLoad={(e) => {
            if (e.source.width && e.source.height) setRatio(e.source.width / e.source.height);
          }}
          onError={() => setFailed(true)}
        />
      </Pressable>
      <Modal visible={zoomed} transparent animationType="fade" onRequestClose={() => setZoomed(false)}>
        <Pressable style={styles.zoom} onPress={() => setZoomed(false)} accessibilityLabel="Close image">
          <Image source={{ uri }} style={styles.zoomImage} contentFit="contain" />
          <Text style={styles.zoomHint}>Tap anywhere to close</Text>
        </Pressable>
      </Modal>
    </View>
  );
}

const PREVIEW_ROWS = 8;
const LONG_CELL = 90;

function TableRow({ cells, widths, color, striped }: {
  cells: string[];
  widths: number[];
  color: string;
  striped: boolean;
}) {
  const [open, setOpen] = useState(false);
  const isLong = cells.some((c) => c.length > LONG_CELL);

  return (
    <Pressable disabled={!isLong} onPress={() => setOpen(!open)} style={[styles.tr, striped && styles.striped]}>
      {cells.map((cell, i) => (
        <View key={i} style={[styles.td, { flex: widths[i] ?? 1 }]}>
          <Text style={[styles.cellText, { color }]} numberOfLines={isLong && !open ? 3 : undefined}>
            {cell}
          </Text>
          {isLong && cell.length > LONG_CELL && (
            <Text style={styles.more}>{open ? 'Show less' : 'Show more'}</Text>
          )}
        </View>
      ))}
    </Pressable>
  );
}

/** Long tables (the country list) get a search box and a "show all" button. */
function HtmlTable({ table, color, strongColor }: { table: Node; color: string; strongColor: string }) {
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);

  const { head, widths, rows } = useMemo(() => {
    const allRows = findAll(table, 'tr');
    const headRow = allRows.find((r) => findAll(r, 'th').length > 0);
    const headCells = headRow ? findAll(headRow, 'th') : [];
    return {
      head: headCells.map((c) => textOf(c).trim()),
      widths: headCells.map((c) => parseFloat(c.attrs.width) || 1),
      rows: allRows
        .map((r) => findAll(r, 'td').map((c) => textOf(c).trim()))
        .filter((r) => r.length > 0),
    };
  }, [table]);

  const isLong = rows.length > PREVIEW_ROWS;
  const term = query.trim().toLowerCase();
  // Search the first column (country name)
  const matches = term ? rows.filter((r) => r[0].toLowerCase().includes(term)) : rows;
  const visible = isLong && !term && !showAll ? matches.slice(0, PREVIEW_ROWS) : matches;

  return (
    <View style={styles.block}>
      {isLong && (
        <TextInput
          style={[styles.tableSearch, { color: strongColor }]}
          placeholder={`Search ${(head[0] || 'table').toLowerCase()}...`}
          placeholderTextColor={color}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
          autoCapitalize="none"
        />
      )}
      <View style={styles.table}>
        {head.length > 0 && (
          <View style={[styles.tr, styles.thRow]}>
            {head.map((cell, i) => (
              <View key={i} style={[styles.td, { flex: widths[i] }]}>
                <Text style={[styles.cellText, styles.bold, { color: strongColor }]}>{cell}</Text>
              </View>
            ))}
          </View>
        )}
        {visible.map((cells, i) => (
          <TableRow key={cells.join('|')} cells={cells} widths={widths} color={color} striped={i % 2 === 0} />
        ))}
        {visible.length === 0 && (
          <Text style={[styles.cellText, styles.td, { color }]}>No matching country found</Text>
        )}
      </View>
      {isLong && !term && (
        <Pressable onPress={() => setShowAll(!showAll)} style={styles.showAll} accessibilityRole="button">
          <Text style={styles.showAllText}>{showAll ? 'Show fewer' : `Show all ${rows.length} rows`}</Text>
        </Pressable>
      )}
    </View>
  );
}

type Props = {
  html: string;
  color: string;
  strongColor: string;
  linkColor: string;
  onLinkPress: (url: string) => void;
};

export function HtmlContent({ html, color, strongColor, linkColor, onLinkPress }: Props) {
  const tree = useMemo(() => parse(html ?? ''), [html]);

  const inline = (node: Node | string, key: number): ReactNode => {
    if (typeof node === 'string') return node;
    if (node.tag === 'br') return '\n';

    const children = node.children.map(inline);
    let style: TextStyle | undefined;
    let onPress: (() => void) | undefined;

    if (node.tag === 'strong' || node.tag === 'b') style = { ...styles.bold, color: strongColor };
    else if (node.tag === 'em' || node.tag === 'i') style = styles.italic;
    else if (node.tag === 'u') style = styles.underline;
    else if (node.tag === 'a' && node.attrs.href) {
      const url = resolveUrl(node.attrs.href);
      if (url) {
        style = { ...styles.underline, color: linkColor };
        onPress = () => onLinkPress(url);
      }
    }

    return (
      <Text key={key} style={style} onPress={onPress}>
        {children}
      </Text>
    );
  };

  /** Groups neighbouring inline content into one <Text>, and stacks block elements. */
  const blocks = (nodes: (Node | string)[]): ReactNode[] => {
    const out: ReactNode[] = [];
    let run: (Node | string)[] = [];

    const flush = () => {
      const hasContent = run.some((n) => typeof n !== 'string' || n.trim() !== '');
      if (hasContent) {
        const parts = [...run];
        // Trim ordinary spaces at the edges of the paragraph
        if (typeof parts[0] === 'string') parts[0] = parts[0].replace(/^ +/, '');
        const last = parts.length - 1;
        const tail = parts[last];
        if (typeof tail === 'string') parts[last] = tail.replace(/ +$/, '');
        out.push(
          <Text key={out.length} style={[styles.text, { color }]}>
            {parts.map(inline)}
          </Text>,
        );
      }
      run = [];
    };

    for (const node of nodes) {
      const isBlock = typeof node !== 'string' && (BLOCK_TAGS.has(node.tag) || hasBlockChild(node));
      if (!isBlock) {
        run.push(node);
        continue;
      }
      flush();
      const element = node as Node;
      const key = out.length;

      if (isImageOnly(element)) {
        // Neighbouring image blocks share one wrapping row
        const images = element.tag === 'img' ? [element] : findAll(element, 'img');
        out.push(
          <View key={key} style={styles.gallery}>
            {images.map((img, i) => (
              <Shot key={i} src={img.attrs.src ?? ''} alt={img.attrs.alt} single={images.length === 1} />
            ))}
          </View>,
        );
      } else if (element.tag === 'table') {
        out.push(<HtmlTable key={key} table={element} color={color} strongColor={strongColor} />);
      } else if (element.tag === 'ul' || element.tag === 'ol') {
        const items = element.children.filter((c): c is Node => typeof c !== 'string' && c.tag === 'li');
        out.push(
          <View key={key} style={styles.list}>
            {items.map((li, i) => (
              <View key={i} style={styles.listRow}>
                <Text style={[styles.text, styles.marker, { color }]}>
                  {element.tag === 'ol' ? `${i + 1}.` : '•'}
                </Text>
                <View style={styles.listBody}>{blocks(li.children)}</View>
              </View>
            ))}
          </View>,
        );
      } else if (element.tag === 'hr') {
        out.push(<View key={key} style={styles.rule} />);
      } else if (/^h[1-6]$/.test(element.tag)) {
        out.push(
          <Text key={key} style={[styles.text, styles.heading, { color: strongColor }]}>
            {element.children.map(inline)}
          </Text>,
        );
      } else {
        out.push(
          <View key={key} style={styles.block}>
            {blocks(element.children)}
          </View>,
        );
      }
    }
    flush();
    return out;
  };

  return <View style={styles.block}>{blocks(tree.children)}</View>;
}

function hasBlockChild(node: Node): boolean {
  return node.children.some((c) => typeof c !== 'string' && (BLOCK_TAGS.has(c.tag) || hasBlockChild(c)));
}

const styles = StyleSheet.create({
  block: { gap: 8 },
  text: { fontSize: 14, lineHeight: 22, fontFamily: 'Lexend_500Medium' },
  bold: { fontFamily: 'Lexend_600SemiBold' },
  italic: { fontStyle: 'italic' },
  underline: { textDecorationLine: 'underline' },
  heading: { fontSize: 15, fontFamily: 'Lexend_600SemiBold' },
  list: { gap: 6 },
  listRow: { flexDirection: 'row', gap: 8 },
  marker: { minWidth: 18 },
  listBody: { flex: 1, gap: 6 },
  rule: { height: 1, backgroundColor: 'rgba(128,128,128,0.25)' },

  gallery: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginVertical: 4 },
  shotHalf: { width: '47%', maxWidth: 229 },
  shotSingle: { width: '100%', maxWidth: 320 },
  shot: { width: '100%', borderRadius: 10, backgroundColor: 'rgba(128,128,128,0.1)' },
  zoom: { flex: 1, backgroundColor: 'rgba(0,0,0,0.92)', padding: 16, justifyContent: 'center' },
  zoomImage: { flex: 1, width: '100%' },
  zoomHint: { color: '#ffffff', textAlign: 'center', paddingVertical: 12, fontSize: 13, fontFamily: 'Lexend_500Medium' },

  table: { borderWidth: 1, borderColor: 'rgba(128,128,128,0.25)', borderRadius: 10, overflow: 'hidden' },
  tr: { flexDirection: 'row' },
  thRow: { backgroundColor: 'rgba(32,142,99,0.15)' },
  striped: { backgroundColor: 'rgba(128,128,128,0.08)' },
  td: { paddingVertical: 10, paddingHorizontal: 10 },
  cellText: { fontSize: 13, lineHeight: 19, fontFamily: 'Lexend_500Medium' },
  more: { marginTop: 4, fontSize: 12, fontFamily: 'Lexend_600SemiBold', color: '#208e63' },
  tableSearch: {
    height: 44,
    paddingHorizontal: 14,
    paddingVertical: 0,
    borderWidth: 1,
    borderColor: 'rgba(128,128,128,0.25)',
    borderRadius: 10,
    fontSize: 14,
    fontFamily: 'Lexend_500Medium',
  },
  showAll: { alignItems: 'center', paddingVertical: 10 },
  showAllText: { fontSize: 13, fontFamily: 'Lexend_600SemiBold', color: '#208e63' },
});

