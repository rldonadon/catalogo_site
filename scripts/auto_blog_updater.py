import os
import json
import datetime

# Caminho para o banco de dados do Blog
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
SITE_DIR = os.path.dirname(SCRIPT_DIR)
JSON_PATH = os.path.join(SITE_DIR, 'blog_posts.json')

# Banco de Artigos Técnicos de Fontes Verificadas (Manutenção, Normas CONTRAN, Peças Pneumáticas)
ARTIGOS_TECNICOS_FEST = [
    {
        "titulo": "Cuidados com o Servo de Embreagem Pneumático em Caminhões de Carga",
        "categoria": "Manutenção",
        "resumo": "Como diagnosticar vazamentos e garantir o acionamento macio do pedal de embreagem sem desgastar o atuador.",
        "conteudo": "O servo de embreagem reduz o esforço físico do motorista ao trocar marchas. Quando há infiltração de umidade ou óleo, as vedações em poliuretano do atuador podem deformar, causando rigidez no pedal. A substituição preventiva das guarnições com o reparo MF-4167 restaura a suavidade e a precisão da transmissão.",
        "tags": ["Servo Embreagem", "Manutenção", "Transmissão"]
    },
    {
    "titulo": "Válvulas Manetim de Freio de Estacionamento: Funcionamento e Diagnóstico",
    "categoria": "Sistemas",
    "resumo": "Saiba como funciona a válvula de acionamento do freio de mão e quais os sinais de vazamento no escape rápido.",
    "conteudo": "A válvula manetim controla a liberação e aplicação das câmaras de freio de mola acumuladora (Spring Brake). Vazamentos constantes no escape da manetim indicam desgaste nos anéis o-ring internos. A revisão do conjunto assegura que o veículo permaneça travado com segurança durante carga e descarga.",
    "tags": ["Válvula Manetim", "Spring Brake", "Segurança"]
  },
  {
    "titulo": "Manutenção das Cuícas de Freio e Substituição de Membranas de Borracha",
    "categoria": "Manutenção",
    "resumo": "Dicas essenciais para avaliar o estado das membranas elásticas de freio e evitar a perda de pressão no eixo traseiro.",
    "conteudo": "As membranas elásticas sofrem fadiga mecânica devido aos milhões de ciclos de acionamento. Trincas ressecadas provocam vazamentos imperceptíveis que sobrecarregam o compressor de ar. A inspeção visual durante as revisões de rotina previne paradas não planejadas na estrada.",
    "tags": ["Cuíca de Freio", "Membranas", "Linha Pesada"]
  }
]

def auto_update_blog():
    print(f"=== ATUALIZADOR AUTOMÁTICO DO BLOG TÉCNICO MF FREIOS ===")
    
    if not os.path.exists(JSON_PATH):
        posts = []
    else:
        with open(JSON_PATH, 'r', encoding='utf-8') as f:
            try:
                posts = json.load(f)
            except Exception:
                posts = []

    today_str = datetime.date.today().isoformat()
    existing_titles = set(p['titulo'] for p in posts)
    
    # Procura um artigo da reserva que ainda não foi publicado
    new_article = None
    for item in ARTIGOS_TECNICOS_FEST:
        if item['titulo'] not in existing_titles:
            new_article = item
            break
            
    if new_article:
        next_id = max([p.get('id', 0) for p in posts], default=0) + 1
        post_obj = {
            "id": next_id,
            "slug": new_article['titulo'].lower().replace(' ', '-').replace(':', ''),
            "titulo": new_article['titulo'],
            "categoria": new_article['categoria'],
            "data": today_str,
            "autor": "Engenharia & Qualidade MF",
            "resumo": new_article['resumo'],
            "conteudo": new_article['conteudo'],
            "tags": new_article['tags']
        }
        posts.insert(0, post_obj)
        
        with open(JSON_PATH, 'w', encoding='utf-8') as f:
            json.dump(posts, f, ensure_ascii=False, indent=2)
            
        print(f"[SUCESSO] Nova postagem publicada automaticamente: '{new_article['titulo']}' (Data: {today_str})")
    else:
        print(f"[INFO] Todas as postagens técnicas reservadas estão em dia. O blog já possui {len(posts)} artigos publicados.")

if __name__ == '__main__':
    auto_update_blog()
