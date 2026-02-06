const IMG = {
  registers: '/images/registers.png',
  addressing: '/images/addressing.png',
  stack: '/images/stack_frame.png',
};

export const manual = [
  {
    id: 'setup',
    group: 'Inicio',
    title: 'Setup pro: NASM + build (Linux / WSL)',
    level: 'core',
    tags: ['nasm', 'wsl', 'build', 'elf64', 'toolchain'],
    excerpt: 'Instala, ensambla, enlaza y ejecuta sin llorar. Incluye comandos listos.',
    summary: 'Si puedes ensamblar y linkear bien, ya ganaste el 50% del curso.',
    content: `
### ¿Dónde lo corres?

**Recomendado:** Linux o **WSL** (Ubuntu) en Windows.

### Instalar herramientas

\`\`\`bash
sudo apt update
sudo apt install nasm binutils gdb
\`\`\`

### Flujo real de compilación

1) **NASM** convierte \`.asm\` en objeto \`.o\`
2) **Linker** produce el ejecutable (ELF)

\`\`\`bash
nasm -f elf64 main.asm -o main.o
ld main.o -o main
./main
\`\`\`

### Consejo pro (cuando uses C/libc)

\`\`\`bash
nasm -f elf64 main.asm -o main.o
gcc -no-pie main.o -o main
./main
\`\`\`

> **¿Por qué \`-no-pie\`?** Evita que el loader meta relocaciones raras en ejemplos simples. Cuando ya domines, lo quitas.

#### Checklist para exponer
- Explica la diferencia entre *ensamblar* (ASM→OBJ) y *enlazar* (OBJ→ELF).
- Di qué es un ejecutable ELF y qué sección guarda el código.
`,
    checklist: [
      'Sé decir qué hace NASM y qué hace el linker (ld/gcc).',
      'Puedo explicar qué es un .o y por qué no se ejecuta solo.',
      'Sé compilar con ld y con gcc (cuando uso libc).',
    ],
  },

  {
    id: 'estructura',
    group: 'Fundamentos',
    title: 'Estructura NASM: .text, .data, .bss (y símbolos)',
    level: 'core',
    tags: ['sections', 'text', 'data', 'bss', 'labels', 'equ'],
    excerpt: 'Cómo se organiza un programa “bien hecho” en NASM.',
    content: `
### Secciones

- **.text**: instrucciones (código)
- **.data**: datos inicializados
- **.bss**: datos reservados (sin inicializar)

\`\`\`nasm
section .data
  msg db "Hola", 10
  len equ $ - msg

section .bss
  buffer resb 64

section .text
  global _start
_start:
  ; tu código
\`\`\`

### Labels, \`equ\` y \`$\`

- Un **label** es una dirección con nombre.
- \`equ\` define constantes en tiempo de ensamblado.
- \`$\` es la posición actual (cursor) del ensamblador.

#### Error típico
\`len equ $ - msg\` funciona porque \`$\` está al final de \`msg\`.
`,
    checklist: [
      'Puedo explicar para qué sirve cada sección.',
      'Sé calcular el tamaño de un string con `$ - label`.',
    ],
  },

  {
    id: 'syscalls',
    group: 'Fundamentos',
    title: 'Syscalls Linux: write + exit (Hello World con propósito)',
    level: 'core',
    tags: ['syscall', 'write', 'exit', 'rax', 'rdi', 'rsi', 'rdx'],
    excerpt: 'Hablar con el kernel sin librerías: registros + syscall.',
    summary: 'Syscall = contrato: número en RAX y argumentos en registros.',
    content: `
### Convención de syscalls (x86-64 Linux)

- **RAX**: número de syscall
- **RDI**: arg1
- **RSI**: arg2
- **RDX**: arg3
- **R10**: arg4
- **R8**: arg5
- **R9**: arg6

### Ejemplo: imprimir y salir

\`\`\`nasm
global _start

section .data
  msg db "Hello NASM", 10
  len equ $ - msg

section .text
_start:
  ; write(1, msg, len)
  mov rax, 1
  mov rdi, 1
  mov rsi, msg
  mov rdx, len
  syscall

  ; exit(0)
  mov rax, 60
  xor rdi, rdi
  syscall
\`\`\`

### Regla pro
Si algo sale mal, **RAX** te puede regresar un valor negativo (error). En programas grandes, eso se valida.
`,
    checklist: [
      'Sé decir qué registro es syscall number (RAX).',
      'Sé explicar por qué write usa RDI/RSI/RDX.',
      'Sé diferenciar syscall vs función de libc.',
    ],
  },

  {
    id: 'registros',
    group: 'CPU',
    title: 'Registros x86-64 (mapa mental + diagrama)',
    level: 'core',
    tags: ['registers', 'rax', 'rbx', 'rcx', 'rdx', 'rsp', 'rbp', 'r8'],
    excerpt: 'Qué hace cada registro (en la práctica) y cuáles debes cuidar.',
    image: IMG.registers,
    content: `
### Los que más vas a usar

- **RAX**: acumulador / retornos / syscalls
- **RDI/RSI/RDX**: argumentos y punteros
- **RSP**: stack pointer (si lo rompes, mueres)
- **RBP**: base pointer (útil para depurar)

### “Caller-saved” vs “Callee-saved” (idea)

- Hay registros que una función puede destruir.
- Otros los debe restaurar si los usa.

> Regla práctica: si no estás seguro, **salva** lo que uses alrededor de un \`call\`.
`,
    checklist: [
      'Puedo explicar por qué RSP es sagrado.',
      'Sé decir qué registro guarda retornos (RAX).',
    ],
  },

  {
    id: 'direccionamiento',
    group: 'Memoria',
    title: 'Direccionamiento: [base + index*scale + disp]',
    level: 'core',
    tags: ['addressing', 'memory', 'lea', 'scale', 'disp'],
    excerpt: 'Cómo se calculan direcciones en memoria y cómo leer arrays.',
    image: IMG.addressing,
    content: `
### Formas comunes

\`\`\`nasm
mov rax, 10          ; inmediato
mov rax, rbx         ; registro
mov rax, [rbx]       ; indirecto por registro
mov rax, [rbp-8]     ; base + desplazamiento
mov rax, [rdi+rcx*8] ; array de qword
\`\`\`

### \`LEA\` (la instrucción más infravalorada)

\`\`\`nasm
; NO lee memoria: solo calcula direcciones
lea rsi, [rel msg]
\`\`\`

### Ejemplo: leer arr[i]

\`\`\`nasm
section .data
  arr dq 10, 20, 30, 40

; rcx = i
lea rdi, [rel arr]
mov rax, [rdi + rcx*8]
\`\`\`
`,
    checklist: [
      'Sé explicar qué hace LEA vs MOV [mem].',
      'Sé indexar arrays con scale 4/8.',
    ],
  },

  {
    id: 'saltos',
    group: 'Control de flujo',
    title: 'CMP/TEST + saltos (if/else de verdad)',
    level: 'core',
    tags: ['cmp', 'test', 'jcc', 'flags', 'zf', 'cf'],
    excerpt: 'Cómo el CPU decide: flags → jump condicional.',
    content: `
### CMP vs TEST

- \`cmp a, b\` calcula **a-b** (solo para flags)
- \`test a, a\` es **AND** (útil para ver si es cero)

\`\`\`nasm
test rax, rax
je  es_cero
; no cero
jmp fin
es_cero:
; ...
fin:
\`\`\`

### Signed vs Unsigned (diferencia que humilla)

- Signed: \`jl\`, \`jg\`, \`jle\`, \`jge\`
- Unsigned: \`jb\`, \`ja\`, \`jbe\`, \`jae\`

> Si confundes signed/unsigned, tus comparaciones *parecen* correctas… hasta que no.
`,
    checklist: [
      'Sé explicar CMP (setea flags) sin guardar resultado.',
      'Sé diferenciar jl/jg vs jb/ja.',
    ],
  },

  {
    id: 'stack',
    group: 'Memoria',
    title: 'Stack frame y llamadas: RSP/RBP sin tragedias',
    level: 'core',
    tags: ['stack', 'rbp', 'rsp', 'call', 'ret', 'prologue'],
    excerpt: 'Tu seguro contra crashes: frame, prologue/epilogue y locals.',
    image: IMG.stack,
    summary: 'Si sabes leer la pila, puedes depurar casi cualquier cosa.',
    content: `
### Prologue/Epilogue clásico

\`\`\`nasm
myfunc:
  push rbp
  mov rbp, rsp
  sub rsp, 32      ; espacio local (ideal múltiplo de 16)

  ; locals: [rbp-8], [rbp-16]...

  leave            ; mov rsp, rbp ; pop rbp
  ret
\`\`\`

### ¿Por qué importa la alineación a 16 bytes?

Al llamar funciones (especialmente libc/SSE), muchas ABIs esperan \`rsp\` alineado. Si no, te pueden salir bugs raros.
`,
    checklist: [
      'Sé dibujar un stack frame simple.',
      'Sé explicar call/ret y la dirección de retorno.',
      'No destruyo RSP “por accidente”.',
    ],
  },

  {
    id: 'abi',
    group: 'Interfaz con C',
    title: 'Calling convention System V (Linux): argumentos en registros',
    level: 'pro',
    tags: ['abi', 'systemv', 'rdi', 'rsi', 'rdx', 'rcx', 'r8', 'r9'],
    excerpt: 'Cómo escribir funciones ASM que C puede llamar (y viceversa).',
    content: `
### Orden de argumentos (enteros/punteros)

1. RDI
2. RSI
3. RDX
4. RCX
5. R8
6. R9

Retorno: **RAX**

### Ejemplo: maxofthree(x, y, z)

\`\`\`nasm
global maxofthree
section .text
maxofthree:
  mov rax, rdi
  cmp rax, rsi
  cmovl rax, rsi
  cmp rax, rdx
  cmovl rax, rdx
  ret
\`\`\`

> \`cmov\` evita saltos: *branchless* cuando aplica.
`,
    checklist: [
      'Sé decir el orden RDI,RSI,RDX,RCX,R8,R9.',
      'Sé retornar en RAX.',
    ],
  },

  {
    id: 'strings',
    group: 'Ejercicios',
    title: 'Ejercicio: strlen en NASM (con explicación)',
    level: 'core',
    tags: ['strlen', 'strings', 'loop', 'memory'],
    excerpt: 'Recorre bytes hasta encontrar 0. Perfecto para hablar de memoria.',
    content: `
### Problema

Implementa \`my_strlen(char* s)\` que regrese el tamaño en \`RAX\`.

### Idea

Sumar un contador hasta que el byte sea 0.

\`\`\`nasm
global my_strlen
section .text
my_strlen:
  xor rax, rax
.next:
  cmp byte [rdi + rax], 0
  je .done
  inc rax
  jmp .next
.done:
  ret
\`\`\`

### Qué estás demostrando

- Indexado \`[rdi + rax]\`
- Comparación byte a byte
- Control de flujo con \`je\` / \`jmp\`
`,
    checklist: [
      'Sé explicar qué es una C-string (terminada en 0).',
      'Sé por qué usamos cmp byte y no qword.',
    ],
  },

  {
    id: 'debug',
    group: 'Herramientas',
    title: 'Debug pro: GDB + objdump (ver lo que el CPU ve)',
    level: 'pro',
    tags: ['gdb', 'objdump', 'debug', 'registers', 'stack'],
    excerpt: 'Breakpoints, registros y memoria. Aquí se aprende de verdad.',
    content: `
### Compilar con símbolos

\`\`\`bash
nasm -f elf64 -g -F dwarf main.asm -o main.o
ld main.o -o main
\`\`\`

### GDB básico

\`\`\`bash
gdb ./main
(gdb) break _start
(gdb) run
(gdb) info registers
(gdb) x/16gx $rsp
(gdb) stepi
\`\`\`

### Ver el desensamblado

\`\`\`bash
objdump -d ./main | less
\`\`\`

> Tip: si puedes explicar un stack dump en la expo, ya humillaste.
`,
    checklist: [
      'Sé poner breakpoints y usar stepi.',
      'Sé inspeccionar stack con x/.. $rsp.',
    ],
  },
];
