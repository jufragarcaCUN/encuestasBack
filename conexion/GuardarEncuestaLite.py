# # 📁 insertaRespuestas.py
# # Este script Python se encarga de recibir datos de una evaluación de lite a docente,
# # procesarlos y almacenarlos en la base de datos de SQL Server.
# # Todas las líneas de este archivo han sido comentadas para deshabilitar su funcionalidad.

# # import sys # Se comenta la importación del módulo 'sys' para el control del sistema.
# # import json # Se comenta la importación del módulo 'json' para manejar datos en formato JSON.
# # from datetime import datetime # Se comenta la importación de 'datetime' para obtener la fecha actual.
# # from Conexion import obtener_conexion # Se comenta la importación de la función que establece la conexión a la base de datos.

# # # Mensaje de confirmación para el inicio del script, dirigido a la salida de error estándar.
# # # sys.stderr.write("📌 Entrando al script Python: insertaRespuestas.py\n")

# # # El código se envuelve en un bloque 'try-except' para un manejo robusto de errores.
# # # try:
# # #     # Verifica que se haya proporcionado al menos un argumento desde la línea de comandos (los datos JSON).
# # #     if len(sys.argv) < 2:
# # #         raise Exception("No se recibieron datos como argumento de línea de comandos.")

# # #     # Lee el argumento de la línea de comandos, que es una cadena JSON, y la convierte en un diccionario de Python.
# # #     entrada_json_str = sys.argv[1]
# # #     data = json.loads(entrada_json_str)

# # #     # Muestra el JSON recibido en la salida de error estándar para fines de depuración.
# # #     sys.stderr.write(f"DEBUG_JSON_RECIBIDO: {data}\n")

# # #     # Extrae los datos relevantes del diccionario 'data'.
# # #     CEDULA_LITE = data['evaluador'] # La cédula del lite que está evaluando.
# # #     cedula_docente = data['evaluado'] # La cédula del docente que está siendo evaluado.
# # #     respuestas = data['respuestas'] # La lista de diccionarios con las respuestas.
# # #     observaciones = data.get('observaciones', '') # Las observaciones opcionales, con un valor por defecto de cadena vacía.

# # #     # Impresión de datos extraídos para depuración.
# # #     sys.stderr.write(f"📥 Cedula LITE: {CEDULA_LITE}\n")
# # #     sys.stderr.write(f"📥 Cedula Docente: {cedula_docente}\n")
# # #     sys.stderr.write(f"📊 Cantidad de respuestas: {len(respuestas)}\n")
# # #     sys.stderr.write(f"📝 Observaciones: {observaciones}\n")

# # #     # Establece una conexión con la base de datos y crea un cursor para ejecutar consultas.
# # #     conn = obtener_conexion()
# # #     cursor = conn.cursor()

# # #     # Ejecuta una consulta para obtener la información de jerarquía del docente y el lite.
# # #     cursor.execute("""
# # #         SELECT 
# # #             LITE, 
# # #             COORDINADOR, 
# # #             ESCUELA,
# # #             PROGRAMA,
# # #             DOCENTES, 
# # #             CEDULA_DOCENTE
# # #         FROM OPERACIONES.JERARQUIA_DOCENTE
# # #         WHERE CEDULA_DOCENTE = ?
# # #           AND CEDULA_LITE = ?;
# # #     """, (cedula_docente, CEDULA_LITE))

# # #     # Obtiene la primera fila del resultado de la consulta.
# # #     fila = cursor.fetchone()
# # #     sys.stderr.write(f"📄 Resultado de la consulta: {fila}\n")

# # #     # Si no se encuentra una fila, lanza una excepción.
# # #     if not fila:
# # #         raise Exception(f"No se encontró información de jerarquía para docente {cedula_docente} y lite {CEDULA_LITE}")

# # #     # Desempaqueta los valores obtenidos de la base de datos en variables individuales.
# # #     LITE, COORDINADOR, ESCUELA, PROGRAMA, DOCENTES, CEDULA_DOCENTE = fila

# # #     # Convierte las respuestas a números enteros y valida que se recibieron 20 respuestas.
# # #     respuestas_numeros = [int(r['respuesta']) for r in respuestas]
# # #     if len(respuestas_numeros) != 20:
# # #         raise Exception(f"❌ Se esperaban 20 respuestas, se recibieron {len(respuestas_numeros)}")

# # #     # Obtiene la fecha y hora actuales y la formatea.
# # #     fecha_actual = datetime.now().strftime('%Y-%m-%d')

# # #     # Define la lista de nombres de las columnas de preguntas en la tabla de la base de datos.
# # #     question_columns = [
# # #         "[CREA ACTIVIDADES EN LA PLATAFORMA SEGÚN EL CALENDARIO ACADÉMICO]",
# # #         "[ASEGURA LA ACCESIBILIDAD DE RECURSOS Y ACTIVIDADES DIGITALES]",
# # #         "[MANTIENE RESPALDO DE LOS MATERIALES PARA CONTINGENCIAS]",
# # #         "[VERIFICA EL FUNCIONAMIENTO DE CONTENIDOS ANTES DE SOCIALIZARLOS]",
# # #         "[PREVÉ Y COMUNICA A TIEMPO POSIBLES DIFICULTADES EN LA REALIZACIÓN DE LAS TAREAS]",
# # #         "[PIDE AL LÍDER INFORMACIÓN O INSUMOS CUANDO NOTA QUE FALTA INFORMACIÓN PARA CUMPLIR LOS OBJETIVOS]",
# # #         "[AJUSTA PRIORIDADES SEGÚN DIRECTRICES ESTRATÉGICAS Y COMUNICA EL IMPACTO]",
# # #         "[EJEMPLIFICA CONCEPTOS IMPARTIDOS EN CLASE CON CASOS REALES DEL SECTOR LABORAL]",
# # #         "[GESTIONA Y PONE A DISPOSICIÓN BIBLIOGRAFÍA ACADÉMICA RECIENTE EN REPOSITORIOS INSTITUCIONALES.]",
# # #         "[DESARROLLA METODOLOGÍAS ACTIVAS PARA REFORZAR CONCEPTOS COMPLEJOS]",
# # #         "[INTEGRA HERRAMIENTAS DIGITALES PROPIAS DE LA DISCIPLINA EN LAS CLASES]",
# # #         "[CUMPLE PLAZOS ESTABLECIDOS SIN NECESIDAD DE RECORDATORIOS]",
# # #         "[GESTIONA MATERIALES Y RECURSOS DE FORMA PROACTIVA]",
# # #         "[TOMA DECISIONES PEDAGÓGICAS BASADAS EN EVIDENCIA EMPÍRICA Y CRITERIOS ACADÉMICOS]",
# # #         "[CAMBIA SU FORMA DE ENSEÑAR SI NOTA POCA PARTICIPACIÓN]",
# # #         "[IMPLEMENTA SOLUCIONES ALTERNATIVAS ANTE FALLOS TÉCNICOS]",
# # #         "[PROGRAMA Y DESARROLLA TUTORÍAS ORIENTADAS POR OBJETIVOS CLAROS Y TIEMPOS DEFINIDOS]",
# # #         "[ENTREGA RETROALIMENTACIÓN DETALLADA EN UN PLAZO OPORTUNO TRAS CADA ENTREGA]",
# # #         "[AJUSTA MATERIALES Y ACTIVIDADES PARA ATENDER NECESIDADES ESPECÍFICAS]",
# # #         "[RESUELVE DUDAS ESPECÍFICAS AL DETECTAR BRECHAS DE APRENDIZAJE]"
# # #     ]

# # #     # Une todos los nombres de las columnas en una sola cadena para la instrucción SQL.
# # #     columns_str = ", ".join(
# # #         ["[CEDULA_LITE]","[LITE]", "[COORDINADOR]", "[ESCUELA]", "[PROGRAMA]", "[DOCENTES]", "[CEDULA_DOCENTE]", "[FECHA_EVALUACION]"]
# # #         + question_columns
# # #         + ["[OBSERVACIONES]"]
# # #     )

# # #     # Crea una lista con todos los valores a insertar, en el mismo orden que las columnas.
# # #     valores = [
# # #         CEDULA_LITE,LITE, COORDINADOR, ESCUELA, PROGRAMA, DOCENTES, CEDULA_DOCENTE,
# # #         fecha_actual
# # #     ] + respuestas_numeros + [observaciones]

# # #     # Crea una cadena de marcadores de posición '?' para la instrucción SQL.
# # #     placeholders = ",".join(["?"] * len(valores))
# # #     sys.stderr.write(f"🧾 Preparando para insertar {len(valores)} valores...\n")

# # #     # Ejecuta la instrucción SQL de inserción con los valores preparados.
# # #     cursor.execute(f"""
# # #         INSERT INTO OPERACIONES.Evaluacion_Lites_A_Docente_PRUEBA (
# # #             {columns_str}
# # #         ) VALUES ({placeholders})
# # #     """, valores)

# # #     # Confirma la transacción y cierra la conexión a la base de datos.
# # #     conn.commit()
# # #     conn.close()

# # #     # Envía un mensaje de éxito a la salida de error estándar.
# # #     sys.stderr.write("✅ Inserción realizada correctamente.\n")

# # #     # Imprime la respuesta JSON de éxito en la salida estándar, que será leída por el proceso padre (Node.js).
# # #     print(json.dumps({
# # #         "acceso": True,
# # #         "mensaje": "✅ Evaluación registrada correctamente en la base de datos.",
# # #         "Nombre docente": DOCENTES,
# # #         "Cedula_docente": CEDULA_DOCENTE,
# # #         "Lite": LITE,
# # #         "Cedula_lite": CEDULA_LITE
# # #     }))

# # # # Captura y maneja cualquier excepción que pueda ocurrir durante la ejecución.
# # # except Exception as e:
# # #     # Registra el error en la salida de error estándar.
# # #     sys.stderr.write(f"❌ Error en ejecución: {str(e)}\n")
# # #     # Imprime una respuesta JSON de error.
# # #     print(json.dumps({
# # #         "acceso": False,
# # #         "mensaje": f"❌ Error en script Python: {str(e)}"
# # #     }))