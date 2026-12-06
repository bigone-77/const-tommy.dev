import { MarkdownAction as MarkdownActionType } from '@/constants/editor-shortcuts';

/**
 * textarea의 현재 커서 위치에 마크다운 또는 커스텀 컴포넌트 태그를 삽입합니다.
 */
export const insertMarkdown = (
  textarea: HTMLTextAreaElement,
  type: MarkdownActionType,
  onChange: (value: string) => void,
) => {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const fullText = textarea.value;
  const selectedText = fullText.substring(start, end);

  let replacement = '';
  let cursorOffset = 0;

  switch (type) {
    // 헤딩 및 텍스트 스타일: mdx-components에서 처리하므로 표준 문법 유지
    case 'h1':
      replacement = `# ${selectedText}`;
      cursorOffset = 2;
      break;
    case 'h2':
      replacement = `## ${selectedText}`;
      cursorOffset = 3;
      break;
    case 'h3':
      replacement = `### ${selectedText}`;
      cursorOffset = 4;
      break;
    case 'h4':
      replacement = `#### ${selectedText}`;
      cursorOffset = 5;
      break;
    case 'bold':
      replacement = `**${selectedText || '텍스트'}**`;
      cursorOffset = 2;
      break;
    case 'italic':
      replacement = `*${selectedText || '텍스트'}*`;
      cursorOffset = 1;
      break;
    case 'underline':
      replacement = `<u>${selectedText || '밑줄'}</u>`;
      cursorOffset = 3;
      break;
    case 'strike':
      replacement = `~~${selectedText || '취소선'}~~`;
      cursorOffset = 2;
      break;
    case 'quote':
      replacement = `> ${selectedText}`;
      cursorOffset = 2;
      break;
    case 'link':
      replacement = `[${selectedText || '링크'}](https://)`;
      cursorOffset = 1;
      break;

    // 🎨 커스텀 컴포넌트 삽입 (mdx-components.tsx와 일치)
    case 'image':
      replacement = `<ImageViewer src="https://" alt="${selectedText || '이미지 설명'}" />`;
      cursorOffset = 18; // src=" 바로 뒤 위치
      break;

    case 'video':
      replacement = `<VideoViewer src="https://" />`;
      cursorOffset = 18; // src=" 바로 뒤 위치
      break;

    case 'code': {
      // 여러 줄 선택 시 코드 블록(```), 한 줄일 시 인라인 코드(`)
      const isMultiLine = selectedText.includes('\n');
      if (isMultiLine) {
        replacement = `\n\`\`\`tsx\n${selectedText}\n\`\`\`\n`;
        cursorOffset = 8;
      } else {
        replacement = `\`${selectedText || '코드'}\``;
        cursorOffset = 1;
      }
      break;
    }
    default:
      return;
  }

  const newValue =
    fullText.substring(0, start) + replacement + fullText.substring(end);
  onChange(newValue);

  // 삽입 후 포커스를 유지하고 커서를 적절한 위치로 이동시킵니다.
  setTimeout(() => {
    textarea.focus();
    const isMultiLineCode = type === 'code' && selectedText.includes('\n');

    if (isMultiLineCode) {
      textarea.setSelectionRange(
        start + cursorOffset,
        start + cursorOffset + selectedText.length,
      );
    } else {
      // JSX 태그나 마크다운 문법 내부를 선택 상태로 유지
      const isWrap = [
        'bold',
        'italic',
        'underline',
        'strike',
        'code',
        'link',
        'image',
        'video',
      ].includes(type);
      const endOffset = isWrap
        ? type === 'link'
          ? 11
          : type === 'image'
            ? 3
            : type === 'video'
              ? 3
              : type === 'underline'
                ? 4
                : cursorOffset
        : 0;

      textarea.setSelectionRange(
        start + cursorOffset,
        isWrap
          ? start + replacement.length - endOffset
          : start + replacement.length,
      );
    }
  }, 0);
};

/**
 * 현재 커서 위치의 스타일을 감지하여 툴바에 반영합니다.
 */
export const getActiveStyles = (
  textarea: HTMLTextAreaElement,
): MarkdownActionType[] => {
  const { selectionStart: start, value } = textarea;
  const active: MarkdownActionType[] = [];
  const lines = value.substring(0, start).split('\n');
  const currentLine = lines[lines.length - 1];

  // 블록 스타일 감지
  if (currentLine.startsWith('# ')) active.push('h1');
  else if (currentLine.startsWith('## ')) active.push('h2');
  else if (currentLine.startsWith('### ')) active.push('h3');
  else if (currentLine.startsWith('#### ')) active.push('h4');
  else if (currentLine.startsWith('> ')) active.push('quote');

  // 인라인 스타일 및 커스텀 태그 감지
  const textAround = value.substring(
    Math.max(0, start - 20),
    Math.min(value.length, start + 20),
  );
  if (textAround.includes('**')) active.push('bold');
  if (textAround.includes('~~')) active.push('strike');
  if (textAround.includes('<u>')) active.push('underline');
  if (textAround.includes('`')) active.push('code');
  if (textAround.includes('<ImageViewer')) active.push('image');
  if (textAround.includes('<VideoViewer')) active.push('video');
  if (textAround.match(/[^*]\*[^*]/)) active.push('italic');

  return active;
};
