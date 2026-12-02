"""Troca os caminhos fixos do Windows (C:\\claude-teste\\social\\...) pelos do runner Linux.

Roda so no GitHub Actions; os arquivos no PC do Leonardo continuam iguais.
"""
import os
import re

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PADRAO = re.compile(r"r'C:\\claude-teste\\social\\([^']*)'")


def trocar(m):
    resto = m.group(1).replace("\\", "/")
    return repr(os.path.join(RAIZ, resto))


for arq in ("leva3/words.py", "leva3/prep.py"):
    p = os.path.join(RAIZ, arq)
    txt = open(p, encoding="utf-8").read()
    novo, n = PADRAO.subn(trocar, txt)
    open(p, "w", encoding="utf-8").write(novo)
    print(f"{arq}: {n} caminho(s) ajustado(s)")
