# # 📁 auth-back/conexion/GuardarEncuestaAcoordinadorACoordinador.py
# # Este script Python se encarga de recibir datos de una evaluación de coordinador a coordinador,
# # procesarlos y almacenarlos en una base de datos SQL Server.
# # Todas las líneas de este archivo han sido comentadas para deshabilitar su funcionalidad.

# # import sys # Se comenta la importación de 'sys' para control del sistema.
# # import json # Se comenta la importación de 'json' para el manejo de datos JSON.
# # from datetime import datetime # Se comenta la importación de 'datetime' para obtener la fecha actual.
# # from Conexion import obtener_conexion # Se comenta la importación de la función que establece la conexión a la base de datos.

# # # Bloque para reconfigurar la codificación de stdout y stderr en Windows para evitar problemas de caracteres.
# # # try:
# # #     if hasattr(sys.stdout, "reconfigure"):
# # #         sys.stdout.reconfigure(encoding="utf-8")
# # #     if hasattr(sys.stderr, "reconfigure"):
# # #         sys.stderr.reconfigure(encoding="utf-8")
# # # except Exception:
# # #     pass

# # # Función 'fail' para manejar errores y salir del script, imprimiendo un mensaje JSON.
# # # def fail(msg: str, *, log=True, code=1):
# # #     if log:
# # #         try:
# # #             sys.stderr.write(f"❌ {msg}\n")
# # #         except Exception:
# # #             pass
# # #     print(json.dumps({"acceso": False, "mensaje": f"❌ {msg}"}))
# # #     sys.exit(code)

# # # Mensaje de inicio del script.
# # # sys.stderr.write("📌 Entrando al script Python: GuardarEncuestaAcoordinadorACoordinador.py\n")

# # # Bloque principal de lógica envuelto en un 'try-except' para manejar excepciones.
# # # try:
# # #     # Verifica que se haya recibido al menos un argumento (los datos de la encuesta).
# # #     if len(sys.argv) < 2:
# # #         fail("No se recibieron datos como argumento.")

# # #     # Parsea la cadena JSON recibida como argumento a un diccionario Python.
# # #     entrada_json_str = sys.argv[1]
# # #     data = json.loads(entrada_json_str)
# # #     sys.stderr.write(f"DEBUG_JSON_RECIBIDO: {data}\n")

# # #     # Extrae los datos necesarios del diccionario JSON.
# # #     # 'evaluador' es la cédula del coordinador que realiza la evaluación.
# # #     CEDULA_COORDINADOR = data["evaluador"]
# # #     # 'evaluado' es la cédula del coordinador que está siendo evaluado.
# # #     CEDULA_EVALUADO = data["evaluado"]
# # #     # 'respuestas' es una lista de diccionarios con las preguntas y sus respuestas.
# # #     respuestas = data["respuestas"]
# # #     # 'observaciones' son comentarios opcionales.
# # #     observaciones = data.get("observaciones", "")

# # #     # Impresión de mensajes de depuración en stderr.
# # #     sys.stderr.write(f"📥 Cédula COORDINADOR_EVALUADOR: {CEDULA_COORDINADOR}\n")
# # #     sys.stderr.write(f"🎯 Cédula COORDINADOR_EVALUADO: {CEDULA_EVALUADO}\n")
# # #     sys.stderr.write(f"📊 Cantidad de respuestas: {len(respuestas)}\n")
# # #     sys.stderr.write(f"📝 Observaciones: {observaciones}\n")

# # #     # Establece la conexión a la base de datos.
# # #     conn = obtener_conexion()
# # #     # Crea un objeto cursor para ejecutar consultas SQL.
# # #     cursor = conn.cursor()

# # #     # Consulta para obtener los datos del coordinador que está evaluando.
# # #     cursor.execute("""
# # #         SELECT DISTINCT COORDINADOR, CEDULA_COORDINADOR
# # #         FROM OPERACIONES.JERARQUIA_DOCENTE
# # #         WHERE CEDULA_COORDINADOR = ?
# # #     """, (CEDULA_COORDINADOR,))
# # #     fila_evaluador = cursor.fetchone()
# # #     if not fila_evaluador:
# # #         fail(f"No se encontró el COORDINADOR_EVALUADOR con cédula {CEDULA_COORDINADOR}", log=True)
# # #     COORDINADOR_EVALUADOR, CEDULA_COORDINADOR_EVALUADOR = fila_evaluador

# # #     # Consulta para obtener los datos del coordinador que está siendo evaluado.
# # #     cursor.execute("""
# # #         SELECT DISTINCT COORDINADOR, CEDULA_COORDINADOR
# # #         FROM OPERACIONES.JERARQUIA_DOCENTE
# # #         WHERE CEDULA_COORDINADOR = ?
# # #     """, (CEDULA_EVALUADO,))
# # #     fila_evaluado = cursor.fetchone()
# # #     if not fila_evaluado:
# # #         fail(f"No se encontró el COORDINADOR_EVALUADO con cédula {CEDULA_EVALUADO}", log=True)
# # #     COORDINADOR_EVALUADO, CEDULA_COORDINADOR_EVALUADO = fila_evaluado

# # #     # Obtiene la fecha actual en formato YYYY-MM-DD.
# # #     fecha_actual = datetime.now().strftime("%Y-%m-%d")

# # #     # Define el esquema y la tabla de destino en la base de datos.
# # #     schema = "OPERACIONES"
# # #     table = "Evaluacion_Coordinador_A_Coordinador_PRUEBA"

# # #     # Define las columnas fijas (no preguntas) en la tabla de destino.
# # #     fixed_cols = {
# # #         "COORDINADOR_EVALUADOR",
# # #         "CEDULA_COORDINADOR_EVALUADOR",
# # #         "COORDINADOR_EVALUADO",
# # #         "CEDULA_COORDINADOR_EVALUADO",
# # #         "FECHA_EVALUACION",
# # #         "OBSERVACIONES",
# # #     }

# # #     # Consulta los nombres de todas las columnas de la tabla de destino para determinar las columnas de preguntas.
# # #     cursor.execute("""
# # #         SELECT COLUMN_NAME
# # #         FROM INFORMATION_SCHEMA.COLUMNS
# # #         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
# # #         ORDER BY ORDINAL_POSITION
# # #     """, (schema, table))
# # #     cols_db = [row[0] for row in cursor.fetchall()]
# # #     if not cols_db:
# # #         fail(f"No se pudieron leer columnas de {schema}.{table}. Verifica permisos o nombre.", log=True)

# # #     # Filtra las columnas para obtener solo las que corresponden a preguntas.
# # #     question_columns = [c for c in cols_db if c.upper() not in fixed_cols]

# # #     # (Opcional) Valida que el número de columnas de preguntas sea el esperado.
# # #     if len(question_columns) != 40:
# # #         fail(
# # #             f"La tabla {schema}.{table} no tiene 40 columnas de preguntas detectables. "
# # #             f"Encontradas: {len(question_columns)} -> {question_columns}",
# # #             log=True
# # #         )

# # #     # Construye la lista de todas las columnas para la instrucción INSERT.
# # #     all_columns = [
# # #         "COORDINADOR_EVALUADOR",
# # #         "CEDULA_COORDINADOR_EVALUADOR",
# # #         "COORDINADOR_EVALUADO",
# # #         "CEDULA_COORDINADOR_EVALUADO",
# # #         "FECHA_EVALUACION",
# # #         *question_columns, # Desempaqueta las columnas de preguntas aquí.
# # #         "OBSERVACIONES",
# # #     ]
# # #     # Formatea los nombres de las columnas para la instrucción SQL.
# # #     columns_str = ", ".join(f"[{c}]" for c in all_columns)

# # #     # Normaliza las respuestas a enteros (si una respuesta no está presente, se usa 1 por defecto).
# # #     respuestas_numeros = [int(r.get("respuesta", 1)) for r in respuestas]
# # #     # Valida que la cantidad de respuestas coincida con el número de columnas de preguntas.
# # #     if len(respuestas_numeros) != len(question_columns):
# # #         fail(
# # #             f"La cantidad de respuestas ({len(respuestas_numeros)}) no coincide con las columnas de preguntas ({len(question_columns)}).",
# # #             log=True
# # #         )

# # #     # Construye la lista de valores para la instrucción INSERT, en el mismo orden que 'all_columns'.
# # #     valores = [
# # #         COORDINADOR_EVALUADOR,
# # #         CEDULA_COORDINADOR_EVALUADOR,
# # #         COORDINADOR_EVALUADO,
# # #         CEDULA_COORDINADOR_EVALUADO,
# # #         fecha_actual,
# # #         *respuestas_numeros, # Desempaqueta los valores de las respuestas aquí.
# # #         observaciones,
# # #     ]

# # #     # Crea una cadena de marcadores de posición '?' para la instrucción SQL.
# # #     placeholders = ",".join(["?"] * len(valores))
# # #     sys.stderr.write(f"🧾 Preparando para insertar {len(valores)} valores...\n")

# # #     # Ejecuta la instrucción INSERT para guardar los datos en la base de datos.
# # #     cursor.execute(f"""
# # #         INSERT INTO {schema}.{table} ({columns_str})
# # #         VALUES ({placeholders})
# # #     """, valores)

# # #     # Confirma la transacción en la base de datos.
# # #     conn.commit()
# # #     sys.stderr.write("✅ Inserción realizada correctamente.\n")

# # #     # Imprime una respuesta JSON indicando el éxito de la operación.
# # #     print(json.dumps({
# # #         "acceso": True,
# # #         "mensaje": "✅ Evaluación registrada correctamente.",
# # #         "COORDINADOR_EVALUADOR": COORDINADOR_EVALUADOR,
# # #         "CEDULA_COORDINADOR_EVALUADOR": CEDULA_COORDINADOR_EVALUADOR,
# # #         "COORDINADOR_EVALUADO": COORDINADOR_EVALUADO,
# # #         "CEDULA_COORDINADOR_EVALUADO": CEDULA_COORDINADOR_EVALUADO,
# # #         "FECHA_EVALUACION": fecha_actual,
# # #         "OBSERVACIONES": observaciones,
# # #     }, ensure_ascii=False))

# # # # Manejo de errores específicos para 'KeyError' (clave faltante en el JSON).
# # # except KeyError as ke:
# # #     fail(f"Falta la clave en el JSON de entrada: {ke}", log=True)
# # # # Manejo de cualquier otra excepción.
# # # except Exception as e:
# # #     try:
# # #         sys.stderr.write(f"❌ Error en ejecución: {str(e)}\n")
# # #     except Exception:
# # #         pass
# # #     print(json.dumps({
# # #         "acceso": False,
# # #         "mensaje": f"❌ Error en script Python: {str(e)}"
# # #     }))
# # # # Bloque 'finally' para asegurar el cierre de recursos (cursor y conexión) sin importar si hubo error o no.
# # # finally:
# # #     try:
# # #         cursor.close()
# # #     except Exception:
# # #         pass
# # #     try:
# # #         conn.close()
# # #     except Exception:
# # #         pass