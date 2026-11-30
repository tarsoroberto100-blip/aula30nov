const fs = require('node:fs');
const path = require('node:path');
const { execSync } = require('node:child_process');

const dir = path.join(process.cwd(), 'lab-git-bisect');
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });

const run = (cmd) => execSync(cmd, { cwd: dir, stdio: 'pipe' });

run('git init -b main');
run('git config user.name "Aluno Senac"');
run('git config user.email "aluno@senac.local"');

const descontoOk = `function calcularDesconto(valor, percentual) {
  if (percentual < 0 || percentual > 100) return 0;
  return valor - (valor * percentual / 100);
}
module.exports = { calcularDesconto };
`;

const testCode = `const assert = require('node:assert');
const { calcularDesconto } = require('./desconto');
assert.strictEqual(calcularDesconto(100, 10), 90, '10% de 100 deve ser 90');
assert.strictEqual(calcularDesconto(200, 25), 150, '25% de 200 deve ser 150');
console.log('PASS: testes ok');
`;

fs.writeFileSync(path.join(dir, 'desconto.js'), descontoOk);
fs.writeFileSync(path.join(dir, 'test.js'), testCode);
fs.writeFileSync(path.join(dir, 'README.md'), '# Lab git bisect\n');

run('git add .');
run('git commit -m "feat: implementa calculo de desconto"');
run('git tag v1.0.0');

for (let i = 1; i <= 20; i++) {
  if (i === 13) {
    // Commit culpado disfarçado de refatoração inocente!
    const descontoBugado = descontoOk.replace(
      'valor * percentual / 100',
      'valor * (percentual / 1000)'
    );
    fs.writeFileSync(path.join(dir, 'desconto.js'), descontoBugado);
    run('git add desconto.js');
    run('git commit -m "refactor: ajusta precisao numerica no modulo"');
  } else {
    fs.appendFileSync(path.join(dir, 'README.md'), `// log de auditoria ${i}\n`);
    run('git add README.md');
    run(`git commit -m "docs: atualiza historico #${i}"`);
  }
}

console.log('');
console.log('Repositorio criado em ./lab-git-bisect com 21 commits!');
console.log('1) Entre na pasta: cd lab-git-bisect');
console.log('2) Rode: node test.js (para confirmar o bug)');
console.log('3) Use: git bisect start -> git bisect bad HEAD -> git bisect good v1.0.0');
console.log('Dica avancada: git bisect run node test.js');
