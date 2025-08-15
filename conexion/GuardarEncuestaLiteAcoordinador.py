# # 📁 auth-back/conexion/GuardarEncuestaAcoordinadorACoordinador.py
# # Este script Python está diseñado para recibir datos de una evaluación de lites a coordinadores,
# # procesarlos y almacenarlos en una base de datos SQL Server.
# # Todas las líneas de este archivo han sido comentadas para deshabilitar su funcionalidad.

# # import sys # Se comenta la importación del módulo 'sys' para interacciones con el sistema.
# # import json # Se comenta la importación del módulo 'json' para el manejo de datos en formato JSON.
# # from datetime import datetime # Se comenta la importación de 'datetime' para obtener la fecha y hora.
# # from Conexion import obtener_conexion # Se comenta la importación de la función para obtener la conexión a la base de datos.

# # # Bloque 'try-except' para reconfigurar la codificación de stdout y stderr en Windows,
# # # lo que ayuda a evitar problemas con caracteres especiales en los logs.
# # # try:
# # #     if hasattr(sys.stdout, "reconfigure"):
# # #         sys.stdout.reconfigure(encoding="utf-8")
# # #     if hasattr(sys.stderr, "reconfigure"):
# # #         sys.stderr.reconfigure(encoding="utf-8")
# # # except Exception:
# # #     pass

# # # Función auxiliar 'fail' que imprime un mensaje de error en formato JSON y sale del script con un código de error.
# # # def fail(msg: str, *, log=True, code=1):
# # #     if log:
# # #         try:
# # #             sys.stderr.write(f"❌ {msg}\n")
# # #         except Exception:
# # #             pass
# # #     print(json.dumps({"acceso": False, "mensaje": f"❌ {msg}"}))
# # #     sys.exit(code)

# # # Función auxiliar '_to_int_safe' que intenta convertir un valor a entero; si falla, devuelve un valor por defecto.
# # # def _to_int_safe(v, default=1):
# # #     try:
# # #         return int(v)
# # #     except Exception:
# # #         return default

# # # Mensaje de depuración que indica el inicio del script.
# # # sys.stderr.write("📌 Entrando al script Python: GuardarEncuestaAcoordinadorACoordinador.py\n")

# # # Bloque principal 'try-except' para manejar cualquier excepción durante la ejecución del script.
# # # try:
# # #     # Verifica si se recibió al menos un argumento (los datos JSON de la encuesta).
# # #     if len(sys.argv) < 2:
# # #         fail("No se recibieron datos como argumento.")

# # #     # Lee la cadena JSON del primer argumento de la línea de comandos y la parsea a un diccionario Python.
# # #     entrada_json_str = sys.argv[1]
# # #     data = json.loads(entrada_json_str)
# # #     sys.stderr.write(f"DEBUG_JSON_RECIBIDO: {data}\n")

# # #     # Extrae la cédula del evaluador (lite), las respuestas y las observaciones del diccionario de datos.
# # #     CEDULA_LITE = str(data["evaluador"]).strip() # Cédula del lite (evaluador).
# # #     respuestas = data.get("respuestas", []) # Lista de respuestas.
# # #     observaciones = data.get("observaciones", "") # Observaciones (opcionales).

# # #     # Mensajes de depuración.
# # #     sys.stderr.write(f"📥 CEDULA_LITE: {CEDULA_LITE}\n")
# # #     sys.stderr.write(f"📊 Cantidad de respuestas recibidas: {len(respuestas)}\n")
# # #     sys.stderr.write(f"📝 Observaciones: {observaciones}\n")

# # #     # Establece la conexión a la base de datos y crea un objeto cursor.
# # #     conn = obtener_conexion()
# # #     cursor = conn.cursor()

# # #     # Consulta para obtener los datos del coordinador (evaluado) y del lite (evaluador) desde la tabla de jerarquía.
# # #     cursor.execute("""
# # #         SELECT DISTINCT
# # #                COORDINADOR,        -- nombre coordinador (evaluado)
# # #                CEDULA_COORDINADOR, -- cédula coordinador (evaluado)
# # #                LITE,               -- nombre del LITE (evaluador)
# # #                ESCUELA
# # #         FROM OPERACIONES.JERARQUIA_DOCENTE
# # #         WHERE CEDULA_LITE = ?
# # #     """, (CEDULA_LITE,))
# # #     fila_evaluador = cursor.fetchone()

# # #     # Si no se encuentra la fila, se lanza un error.
# # #     if not fila_evaluador:
# # #         fail(f"No se encontró el CEDULA_LITE con cédula {CEDULA_LITE}", log=True)

# # #     # Desempaqueta los valores obtenidos de la base de datos.
# # #     COORDINADOR, CEDULA_COORDINADOR, LITE, ESCUELA = fila_evaluador

# # #     # Obtiene la fecha actual en formato "YYYY-MM-DD".
# # #     fecha_actual = datetime.now().strftime("%Y-%m-%d")

# # #     # Define el esquema y la tabla de destino en la base de datos.
# # #     schema = "OPERACIONES"
# # #     table = "Evaluacion_Lites_A_Coordinador_PRUEBA" # Asegúrate de que el nombre de la tabla sea correcto.

# # #     # Define un conjunto de nombres de columnas fijas que no son preguntas.
# # #     fixed_cols = {
# # #         "CEDULA_LITE",
# # #         "LITE",
# # #         "CEDULA_COORDINADOR",
# # #         "COORDINADOR",
# # #         "ESCUELA",
# # #         "FECHA_EVALUACION",
# # #         "OBSERVACIONES",
# # #     }
# # #     fixed_cols_upper = {c.upper() for c in fixed_cols} # Convierte a mayúsculas para comparación sin distinción de mayúsculas/minúsculas.

# # #     # Consulta los nombres de las columnas de la tabla de destino para auto-detectar las columnas de preguntas.
# # #     cursor.execute("""
# # #         SELECT COLUMN_NAME
# # #         FROM INFORMATION_SCHEMA.COLUMNS
# # #         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
# # #         ORDER BY ORDINAL_POSITION
# # #     """, (schema, table))
# # #     cols_db = [row[0] for row in cursor.fetchall()]

# # #     # Si no se pueden leer las columnas, lanza un error.
# # #     if not cols_db:
# # #         fail(f"No se pudieron leer columnas de {schema}.{table}. Verifica permisos o nombre.", log=True)

# # #     # Filtra las columnas para obtener solo las que corresponden a preguntas (las que no están en 'fixed_cols').
# # #     question_columns = [c for c in cols_db if c.upper() not in fixed_cols_upper]
# # #     n_cols = len(question_columns) # Número de columnas de preguntas detectadas.

# # #     # Si no se detecta ninguna columna de preguntas, lanza un error.
# # #     if n_cols == 0:
# # #         fail(f"La tabla {schema}.{table} no tiene columnas de preguntas detectables.", log=True)

# # #     sys.stderr.write(f"🧩 Columnas de preguntas detectadas en BD: {n_cols}\n")

# # #     # -----------------------------------------------------------------------------
# # #     # 🧠 LÓGICA DE MAPEADOR DE RESPUESTAS A COLUMNAS DE LA BD
# # #     # Se intenta mapear las respuestas por nombre de columna (insensible a mayúsculas/minúsculas)
# # #     # o por índice (si 'pregunta' es un número). Si no hay coincidencia, se usa el orden de llegada.
# # #     # -----------------------------------------------------------------------------
# # #     # Crea un diccionario para mapear nombres de columna en mayúsculas a sus índices dentro de 'question_columns'.
# # #     col_index_by_upper = {c.upper(): i for i, c in enumerate(question_columns)}

# # #     # Inicializa una lista de respuestas con valores por defecto (1) para cada columna de pregunta.
# # #     respuestas_numeros = [1] * n_cols

# # #     # Variable para contar cuántas respuestas se asignaron por nombre/índice.
# # #     asignados = 0
# # #     for item in respuestas:
# # #         nombre = str(item.get("pregunta", "")).strip() # Nombre de la pregunta del JSON.
# # #         valor = _to_int_safe(item.get("respuesta", 1), default=1) # Valor de la respuesta, convertido a entero.

# # #         # Intento 1: Mapear por el nombre exacto de la columna (insensible a mayúsculas/minúsculas).
# # #         key_upper = nombre.upper()
# # #         if key_upper in col_index_by_upper:
# # #             idx = col_index_by_upper[key_upper]
# # #             respuestas_numeros[idx] = valor
# # #             asignados += 1
# # #         else:
# # #             # Intento 2: Si el nombre de la pregunta es un índice numérico (ej. "1", "2").
# # #             try:
# # #                 posible_idx = int(nombre) - 1 # Se resta 1 porque los índices de Python son base 0.
# # #                 if 0 <= posible_idx < n_cols:
# # #                     respuestas_numeros[posible_idx] = valor
# # #                     asignados += 1
# # #             except Exception:
# # #                 pass # Ignora si no es un número válido.

# # #     # Si no se pudo asignar ninguna respuesta por nombre/índice y hay respuestas en el JSON,
# # #     # se asume que las respuestas vienen en el orden de las columnas de preguntas.
# # #     if asignados == 0 and len(respuestas) > 0:
# # #         sys.stderr.write("ℹ️ No hubo match por nombre/índice. Usando orden de llegada.\n")
# # #         solo_valores = [_to_int_safe(r.get("respuesta", 1), default=1) for r in respuestas]
# # #         # Ajusta la longitud de la lista de respuestas_numeros a la cantidad de columnas.
# # #         if len(solo_valores) >= n_cols:
# # #             respuestas_numeros = solo_valores[:n_cols] # Trunca si hay más respuestas que columnas.
# # #             if len(solo_valores) > n_cols:
# # #                 sys.stderr.write(
# # #                     f"⚠️ Llegaron {len(solo_valores)} respuestas, pero hay {n_cols} columnas. Se truncaron {len(solo_valores) - n_cols}.\n"
# # #                 )
# # #         else:
# # #             # Completa con valores por defecto (1) si faltan respuestas.
# # #             faltan = n_cols - len(solo_valores)
# # #             respuestas_numeros = solo_valores + [1] * faltan
# # #             sys.stderr.write(
# # #                 f"⚠️ Llegaron {len(solo_valores)} respuestas y hay {n_cols} columnas. Se completaron {faltan} con valor 1.\n"
# # #             )
# # #     else:
# # #         # Si llegaron más respuestas que columnas y se asignaron al menos tantas como columnas,
# # #         # se ignoran las respuestas sobrantes no mapeadas.
# # #         if len(respuestas) > n_cols and asignados >= n_cols:
# # #             sys.stderr.write(
# # #                 f"⚠️ Llegaron {len(respuestas)} respuestas y hay {n_cols} columnas. Se ignoraron las sobrantes no mapeadas.\n"
# # #             )

# # #     # Define el orden final de todas las columnas para la instrucción INSERT.
# # #     all_columns = [
# # #         "CEDULA_LITE",
# # #         "LITE",
# # #         "CEDULA_COORDINADOR",
# # #         "COORDINADOR",
# # #         "ESCUELA",
# # #         "FECHA_EVALUACION",
# # #         *question_columns, # Incluye las columnas de preguntas.
# # #         "OBSERVACIONES",
# # #     ]
# # #     # Formatea los nombres de las columnas para la instrucción SQL (con corchetes).
# # #     columns_str = ", ".join(f"[{c}]" for c in all_columns)

# # #     # Prepara la lista de valores a insertar, asegurándose de que estén en el mismo orden que 'all_columns'.
# # #     valores = [
# # #         CEDULA_LITE,
# # #         LITE,
# # #         CEDULA_COORDINADOR,
# # #         COORDINADOR,
# # #         ESCUELA,
# # #         fecha_actual,
# # #         *respuestas_numeros, # Incluye los valores numéricos de las respuestas.
# # #         observaciones,
# # #     ]

# # #     # Crea una cadena de marcadores de posición '?' para la instrucción SQL, uno por cada valor.
# # #     placeholders = ",".join(["?"] * len(valores))
# # #     sys.stderr.write(f"🧾 Preparando para insertar {len(valores)} valores (preguntas en BD: {n_cols})...\n")

# # #     # Ejecuta la instrucción INSERT en la base de datos.
# # #     cursor.execute(f"""
# # #         INSERT INTO {schema}.{table} ({columns_str})
# # #         VALUES ({placeholders})
# # #     """, valores)

# # #     # Confirma la transacción en la base de datos para guardar los cambios.
# # #     conn.commit()
# # #     sys.stderr.write("✅ Inserción realizada correctamente.\n")

# # #     # Imprime una respuesta JSON de éxito en la salida estándar, incluyendo los datos de la evaluación.
# # #     print(json.dumps({
# # #         "acceso": True,
# # #         "mensaje": "✅ Evaluación registrada correctamente.",
# # #         "CEDULA_LITE": CEDULA_LITE,
# # #         "LITE": LITE,
# # #         "CEDULA_COORDINADOR": CEDULA_COORDINADOR,
# # #         "COORDINADOR": COORDINADOR,
# # #         "ESCUELA": ESCUELA,
# # #         "FECHA_EVALUACION": fecha_actual
# # #     }, ensure_ascii=False))

# # # # Manejo de errores específicos para 'KeyError' (clave faltante en el JSON de entrada).
# # # except KeyError as ke:
# # #     fail(f"Falta la clave en el JSON de entrada: {ke}", log=True)

# # # # Manejo general de cualquier otra excepción.
# # # except Exception as e:
# # #     try:
# # #         sys.stderr.write(f"❌ Error en ejecución: {str(e)}\n")
# # #     except Exception:
# # #         pass
# # #     print(json.dumps({
# # #         "acceso": False,
# # #         "mensaje": f"❌ Error en script Python: {str(e)}"
# # #     }))

# # # # Bloque 'finally' para asegurar que el cursor y la conexión a la base de datos se cierren,
# # # # independientemente de si hubo un error o no.
# # # finally:
# # #     try:
# # #         cursor.close()
# # #     except Exception:
# # #         pass
# # #     try:
# # #         conn.close()
# # #     except Exception:
# # #         pass