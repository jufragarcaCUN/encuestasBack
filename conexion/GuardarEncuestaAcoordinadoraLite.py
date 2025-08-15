# # 📁 auth-back/conexion/GuardarEncuestaAcoordinadoraLite.py
# # Este script está diseñado para recibir datos de encuestas en formato JSON desde Node.js,
# # procesarlos y guardarlos en una base de datos SQL Server.
# # Todas las líneas están comentadas para deshabilitar su funcionalidad.

# # import sys # Se comenta la importación de la biblioteca 'sys'.
# # import json # Se comenta la importación de la biblioteca 'json'.
# # from datetime import datetime # Se comenta la importación de 'datetime' del módulo 'datetime'.
# # from Conexion import obtener_conexion # Se comenta la importación de 'obtener_conexion' del módulo 'Conexion'.

# # # --- Fix de encoding para Windows (evita \U000... en logs) ---
# # # try:
# # #     if hasattr(sys.stdout, "reconfigure"):
# # #         sys.stdout.reconfigure(encoding="utf-8")
# # #     if hasattr(sys.stderr, "reconfigure"):
# # #         sys.stderr.reconfigure(encoding="utf-8")
# # # except Exception:
# # #     pass

# # # def fail(msg: str, *, log=True, code=1):
# # #     if log:
# # #         try:
# # #             sys.stderr.write(f"❌ {msg}\n")
# # #         except Exception:
# # #             pass
# # #     print(json.dumps({"acceso": False, "mensaje": f"❌ {msg}"}))
# # #     sys.exit(code)

# # # 🔍 Inicio
# # # sys.stderr.write("📌 Entrando al script Python: GuardarEncuestaAcoordinadoraLite.py\n")

# # # try:
# # #     # ✅ Arg obligatorio
# # #     if len(sys.argv) < 2:
# # #         fail("No se recibieron datos como argumento.")

# # #     # 📥 Parseo de JSON
# # #     entrada_json_str = sys.argv[1]
# # #     data = json.loads(entrada_json_str)
# # #     sys.stderr.write(f"DEBUG_JSON_RECIBIDO: {data}\n")

# # #     # 🔹 Mapeo correcto según tu regla:
# # #     #    evaluador = COORDINADOR / evaluado = LITE
# # #     CEDULA_COORDINADOR = data["evaluador"]          # coordinador (quien responde)
# # #     CEDULA_LITE = data["evaluado"]                  # lite (evaluado)
# # #     respuestas = data["respuestas"]                 # lista de {pregunta, respuesta}
# # #     observaciones = data.get("observaciones", "")

# # #     sys.stderr.write(f"📥 Cédula COORDINADOR (evaluador): {CEDULA_COORDINADOR}\n")
# # #     sys.stderr.write(f"🎯 Cédula LITE (evaluado): {CEDULA_LITE}\n")
# # #     sys.stderr.write(f"📊 Cantidad de respuestas: {len(respuestas)}\n")
# # #     sys.stderr.write(f"📝 Observaciones: {observaciones}\n")

# # #     # 🔎 Conexión
# # #     conn = obtener_conexion()
# # #     cursor = conn.cursor()

# # #     # 💡 Validar relación exacta COORDINADOR–LITE en jerarquía
# # #     cursor.execute(
# # #         """
# # #         SELECT DISTINCT 
# # #             CEDULA_LITE,
# # #             LITE,
# # #             CEDULA_COORDINADOR,
# # #             COORDINADOR,
# # #             ESCUELA
# # #         FROM OPERACIONES.JERARQUIA_DOCENTE
# # #         WHERE CEDULA_COORDINADOR = ? AND CEDULA_LITE = ?
# # #         """,
# # #         (CEDULA_COORDINADOR, CEDULA_LITE)
# # #     )
# # #     fila = cursor.fetchone()
# # #     sys.stderr.write(f"📄 Resultado de la consulta: {fila}\n")

# # #     if not fila:
# # #         fail(
# # #             f"No se encontró relación COORDINADOR–LITE para COORDINADOR {CEDULA_COORDINADOR} y LITE {CEDULA_LITE}",
# # #             log=True
# # #         )

# # #     # Desempaquetar (5 columnas)
# # #     ced_lite_db, LITE, ced_coord_db, COORDINADOR, ESCUELA = fila

# # #     # 📆 Fecha actual
# # #     fecha_actual = datetime.now().strftime("%Y-%m-%d")

# # #     # === AUTO-DETECCIÓN DE COLUMNAS DE LA TABLA DE DESTINO ===
# # #     schema = "OPERACIONES"
# # #     table = "Evaluacion_Coordinador_A_LITE_PRUEBA"

# # #     # Columnas fijas que NO son preguntas
# # #     fixed_cols = {
# # #         "CEDULA_COORDINADOR",
# # #         "COORDINADOR",
# # #         "ESCUELA",
# # #         "CEDULA_LITE",
# # #         "LITE",
# # #         "FECHA_EVALUACION",
# # #         "OBSERVACIONES",
# # #     }

# # #     cursor.execute(
# # #         """
# # #         SELECT COLUMN_NAME
# # #         FROM INFORMATION_SCHEMA.COLUMNS
# # #         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
# # #         ORDER BY ORDINAL_POSITION
# # #         """,
# # #         (schema, table)
# # #     )
# # #     cols_db = [row[0] for row in cursor.fetchall()]

# # #     if not cols_db:
# # #         fail(f"No se pudieron leer columnas de {schema}.{table}. Verifica permisos o nombre.", log=True)

# # #     # Preguntas = todo lo que no sea fijo
# # #     question_columns = [c for c in cols_db if c.upper() not in fixed_cols]

# # #     if len(question_columns) != 40:
# # #         fail(
# # #             f"La tabla {schema}.{table} no tiene 40 columnas de preguntas detectables. "
# # #             f"Encontradas: {len(question_columns)} -> {question_columns}",
# # #             log=True
# # #         )

# # #     # Orden final de columnas del INSERT (mismo orden para valores)
# # #     all_columns = (
# # #         ["CEDULA_COORDINADOR", "COORDINADOR", "ESCUELA", "CEDULA_LITE", "LITE", "FECHA_EVALUACION"]
# # #         + question_columns
# # #         + ["OBSERVACIONES"]
# # #     )
# # #     columns_str = ", ".join([f"[{c}]" for c in all_columns])

# # #     # Normalizar respuestas a enteros (si no viene, por defecto 1)
# # #     respuestas_numeros = [int(r.get("respuesta", 1)) for r in respuestas]
# # #     if len(respuestas_numeros) != len(question_columns):
# # #         fail(
# # #             f"La cantidad de respuestas ({len(respuestas_numeros)}) no coincide con las columnas de preguntas ({len(question_columns)}).",
# # #             log=True
# # #         )

# # #     # 📦 Valores en el MISMO orden que all_columns
# # #     valores = [
# # #         CEDULA_COORDINADOR,
# # #         COORDINADOR,
# # #         ESCUELA,
# # #         CEDULA_LITE,
# # #         LITE,
# # #         fecha_actual
# # #     ] + respuestas_numeros + [observaciones]

# # #     placeholders = ",".join(["?"] * len(valores))
# # #     sys.stderr.write(f"🧾 Preparando para insertar {len(valores)} valores...\n")
# # #     sys.stderr.write(f"\nSQL:\nINSERT INTO {schema}.{table} ({columns_str}) VALUES ({placeholders})\n")
# # #     sys.stderr.write(f"COLS PREGUNTAS ({len(question_columns)}): {question_columns}\n")
# # #     sys.stderr.write(f"PARAMS COUNT: {len(valores)}\n")


# # #     # 🛠 Inserción
# # #     cursor.execute(
# # #         f"""
# # #         INSERT INTO {schema}.{table} (
# # #             {columns_str}
# # #         ) VALUES ({placeholders})
# # #         """,
# # #         valores
# # #     )

# # #     conn.commit()
# # #     sys.stderr.write("✅ Inserción realizada correctamente.\n")

# # #     # 📤 Respuesta OK
# # #     print(json.dumps({
# # #         "acceso": True,
# # #         "mensaje": "✅ Evaluación registrada correctamente en la base de datos.",
# # #         "CEDULA_COORDINADOR": CEDULA_COORDINADOR,
# # #         "COORDINADOR": COORDINADOR,
# # #         "ESCUELA": ESCUELA,
# # #         "CEDULA_LITE": CEDULA_LITE,
# # #         "LITE": LITE
# # #     }))

# # # except KeyError as ke:
# # #     fail(f"Falta la clave en el JSON de entrada: {ke}", log=True)
# # # except Exception as e:
# # #     # Log y respuesta de error
# # #     try:
# # #         sys.stderr.write(f"❌ Error en ejecución: {str(e)}\n")
# # #     except Exception:
# # #         pass
# # #     print(json.dumps({
# # #         "acceso": False,
# # #         "mensaje": f"❌ Error en script Python: {str(e)}"
# # #     }))
# # # finally:
# # #     # Cierre seguro
# # #     try:
# # #         cursor.close()
# # #     except Exception:
# # #         pass
# # #     try:
# # #         conn.close()
# # #     except Exception:
# # #         pass