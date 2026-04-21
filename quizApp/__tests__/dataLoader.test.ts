import path from 'path';
import fs from 'fs';
import {
  buildExternalId,
  loadQuestionsFromFile,
  getDataFiles,
  RawQuestion,
} from '../src/lib/dataLoader';
import os from 'os';

// ---------------------------------------------------------------------------
// buildExternalId
// ---------------------------------------------------------------------------

describe('buildExternalId', () => {
  const base: RawQuestion = {
    supertopic: 'Fundamentos',
    topic: 'Conceptos Básicos',
    difficulty: 1,
    question: '¿Qué es un SO?',
    answer: 'Un sistema operativo.',
    distractors: ['Un antivirus', 'Un editor de texto'],
  };

  it('usa el campo id cuando está presente y no vacío', () => {
    const q = { ...base, id: 'my-unique-id' };
    expect(buildExternalId(q)).toBe('my-unique-id');
  });

  it('ignora id vacío y construye clave desde campos', () => {
    const q = { ...base, id: '   ' };
    expect(buildExternalId(q)).toBe('Fundamentos||Conceptos Básicos||¿Qué es un SO?');
  });

  it('construye clave desde campos cuando no hay id', () => {
    expect(buildExternalId(base)).toBe('Fundamentos||Conceptos Básicos||¿Qué es un SO?');
  });

  it('dos preguntas con mismo supertopic+topic+texto generan el mismo id', () => {
    const a = buildExternalId(base);
    const b = buildExternalId({ ...base, answer: 'Otro texto de respuesta' });
    expect(a).toBe(b);
  });

  it('dos preguntas con texto distinto generan ids distintos', () => {
    const a = buildExternalId(base);
    const b = buildExternalId({ ...base, question: '¿Qué es un kernel?' });
    expect(a).not.toBe(b);
  });
});

// ---------------------------------------------------------------------------
// loadQuestionsFromFile
// ---------------------------------------------------------------------------

describe('loadQuestionsFromFile', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'quiz-test-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  function writeJson(name: string, content: unknown) {
    const filePath = path.join(tmpDir, name);
    fs.writeFileSync(filePath, JSON.stringify(content));
    return filePath;
  }

  it('carga un fichero válido y devuelve las preguntas', async () => {
    const filePath = writeJson('ok.json', [
      {
        supertopic: 'SO',
        topic: 'Básico',
        difficulty: 1,
        question: '¿Qué es la RAM?',
        answer: 'Memoria volátil',
        distractors: ['CPU', 'Disco duro'],
      },
    ]);
    const questions = await loadQuestionsFromFile(filePath);
    expect(questions).toHaveLength(1);
    expect(questions[0].answer).toBe('Memoria volátil');
  });

  it('lanza error si el fichero no contiene un array', async () => {
    const filePath = writeJson('bad.json', { supertopic: 'SO' });
    await expect(loadQuestionsFromFile(filePath)).rejects.toThrow(
      'must contain an array'
    );
  });

  it('lanza error si falta un campo obligatorio', async () => {
    const filePath = writeJson('missing.json', [
      { supertopic: 'SO', topic: 'T', difficulty: 1, question: '?', answer: 'A' },
      // falta distractors
    ]);
    await expect(loadQuestionsFromFile(filePath)).rejects.toThrow(
      'Missing required fields'
    );
  });

  it('lanza error si distractors no es un array', async () => {
    const filePath = writeJson('bad-distractors.json', [
      {
        supertopic: 'SO',
        topic: 'T',
        difficulty: 1,
        question: '?',
        answer: 'A',
        distractors: 'no-array',
      },
    ]);
    await expect(loadQuestionsFromFile(filePath)).rejects.toThrow(
      'distractors must be an array'
    );
  });

  it('lanza error si el JSON está malformado', async () => {
    const filePath = path.join(tmpDir, 'malformed.json');
    fs.writeFileSync(filePath, '{ this is not valid json }');
    await expect(loadQuestionsFromFile(filePath)).rejects.toThrow();
  });
});

// ---------------------------------------------------------------------------
// getDataFiles
// ---------------------------------------------------------------------------

describe('getDataFiles', () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'quiz-files-test-'));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('devuelve solo ficheros .json', async () => {
    fs.writeFileSync(path.join(tmpDir, 'a.json'), '[]');
    fs.writeFileSync(path.join(tmpDir, 'b.json'), '[]');
    fs.writeFileSync(path.join(tmpDir, 'readme.md'), '# doc');
    const files = await getDataFiles(tmpDir);
    expect(files).toHaveLength(2);
    expect(files.every((f) => f.endsWith('.json'))).toBe(true);
  });

  it('devuelve array vacío si el directorio no existe', async () => {
    const files = await getDataFiles('/ruta/que/no/existe');
    expect(files).toEqual([]);
  });

  it('devuelve array vacío si no hay ficheros .json', async () => {
    fs.writeFileSync(path.join(tmpDir, 'notes.txt'), 'hola');
    const files = await getDataFiles(tmpDir);
    expect(files).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// Validación de integridad de los ficheros de datos reales
// ---------------------------------------------------------------------------

describe('Integridad de ficheros en data/', () => {
  const dataDir = path.resolve(__dirname, '../data');

  it('el directorio data/ contiene al menos un fichero JSON', async () => {
    const files = await getDataFiles(dataDir);
    expect(files.length).toBeGreaterThan(0);
  });

  it('todos los ficheros JSON son válidos y tienen los campos requeridos', async () => {
    const files = await getDataFiles(dataDir);
    for (const file of files) {
      const questions = await loadQuestionsFromFile(file);
      expect(questions.length).toBeGreaterThan(0);
      for (const q of questions) {
        expect(q.supertopic).toBeTruthy();
        expect(q.topic).toBeTruthy();
        expect(q.question).toBeTruthy();
        expect(q.answer).toBeTruthy();
        expect(Array.isArray(q.distractors)).toBe(true);
        expect(q.distractors.length).toBeGreaterThanOrEqual(2);
        expect([1, 2, 3]).toContain(q.difficulty);
      }
    }
  });

  it('no hay preguntas duplicadas (mismo externalId) entre todos los ficheros', async () => {
    const files = await getDataFiles(dataDir);
    const seen = new Set<string>();
    const duplicates: string[] = [];
    for (const file of files) {
      const questions = await loadQuestionsFromFile(file);
      for (const q of questions) {
        const eid = buildExternalId(q);
        if (seen.has(eid)) {
          duplicates.push(`${path.basename(file)}: "${q.question.slice(0, 60)}"`);
        }
        seen.add(eid);
      }
    }
    expect(duplicates).toEqual([]);
  });
});
