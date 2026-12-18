#!/usr/bin/env python3
"""Varre o repositório atrás de termos que não podem ir a público.
Uso: python3 -I tools/scan_proibidos.py [pasta]   (sai com código 1 se achar algo)
Também varre imagens embutidas (base64) só pelo tamanho: logos devem ser trocados à mão."""
import os, re, sys
RAIZ = sys.argv[1] if len(sys.argv) > 1 else '.'
PADROES = {
 'marca/empresa': r'Dam[aá]sio|damasio|rdamasio|R\. ?Dam|Motope[cç]as|\bTD Motopeças|MDM DISTRIBUIDORA|RD MOTOPECAS|MOTO BIKE',
 'sistemas internos': r'Entregou|portal\.entregou|bpms\.|camunda|GLPI|suporte\.[a-z]+\.com\.br|relatorios\.[a-z]+\.com\.br|eSales|Rocket\.chat',
 'siglas de CD reais': r'\b(?:DMPI|DMCE|DMMA|DMBA|DMRN|DMPA|DMPB|DMPE|TDCNT|TDSUL|TDMA|CPLCE|DM ?(?:PI|CE|MA|BA|RN|PA|PB|PE))\b',
 'Apps Script real': r'script\.google\.com/macros/s/[A-Za-z0-9_-]{20,}',
 'e-mail corporativo': r'[\w.+-]+@(?!example\.|controltower\.example|gmail\.com)[\w-]+\.(?:com\.br|com|net|org)',
 'CNPJ real': r'\b\d{2}\.?\d{3}\.?\d{3}/?\d{4}-?\d{2}\b',
 'CPF': r'\b\d{3}\.\d{3}\.\d{3}-\d{2}\b',
 'ID de planilha/arquivo': r'\b1[A-Za-z0-9_-]{43}\b',
}
OK_CNPJ = re.compile(r'00\.?000\.?000/?000[01]-?(?:00|91)')  # CNPJs de exemplo
EXT = {'.html','.js','.css','.json','.md','.txt','.csv','.svg','.py'}
achou = 0
for d, _, fs in os.walk(RAIZ):
    if '/.git' in d or d.endswith('.git') or '/_privado' in d or os.path.basename(d)=='_privado' or d.endswith('shared/vendor'): continue
    for f in fs:
        if f == 'scan_proibidos.py' or os.path.splitext(f)[1].lower() not in EXT: continue
        p = os.path.join(d, f); s = open(p, encoding='utf8', errors='ignore').read()
        s = re.sub(r'data:[a-z/+-]+;base64,[A-Za-z0-9+/=]+', 'DATA', s)
        for nome, pat in PADROES.items():
            for m in re.finditer(pat, s, re.I if nome in ('marca/empresa','sistemas internos') else 0):
                if nome == 'CNPJ real' and OK_CNPJ.search(m.group(0)): continue
                if nome == 'CPF' and m.group(0) == '000.000.000-00': continue
                achou += 1
                print(f'{p}: [{nome}] …{s[max(0,m.start()-30):m.end()+30]!r}')
        for m in re.finditer(r'data:image/[a-z+]+;base64,', open(p, encoding='utf8', errors='ignore').read()):
            print(f'{p}: [imagem embutida] confira se não é logo/foto real'); break
print('\nOK: nada proibido encontrado.' if not achou else f'\n{achou} ocorrência(s). Corrija antes de publicar.')
sys.exit(1 if achou else 0)
