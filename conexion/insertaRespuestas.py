# import sys # Se comenta la importación del módulo 'sys' para interacciones con el sistema.
# import json # Se comenta la importación del módulo 'json' para el manejo de datos en formato JSON.
# import pyodbc # Se comenta la importación de 'pyodbc' para la conexión a bases de datos ODBC.
# from datetime import datetime # Se comenta la importación de 'datetime' para obtener la fecha y hora.
# from Conexion import obtener_conexion # Se comenta la importación de la función para obtener la conexión a la base de datos.

# # 🔍 Tramo 1: Confirmar entrada al script
# # sys.stderr.write("📌 Entrando al script Python: insertaRespuestas.py\n")

# # Bloque 'try-except' para manejar cualquier excepción durante la ejecución del script.
# # try:
# #     # 🔍 Tramo 2: Leer y parsear entrada
# #     # entrada = sys.stdin.read() # Se comenta la lectura de la entrada estándar.
# #     # data = json.loads(entrada) # Se comenta el parseo del JSON.

# #     # cedula = data['cedula'] # Se comenta la extracción de la cédula.
# #     # respuestas = data['respuestas'] # Se comenta la extracción de las respuestas.
# #     # observaciones = data.get('observaciones', '') # Se comenta la extracción de observaciones.

# #     # sys.stderr.write(f"📥 Cedula recibida: {cedula}\n") # Se comenta el log de la cédula.
# # #     sys.stderr.write(f"📊 Respuestas recibidas: {len(respuestas)}\n") # Se comenta el log de la cantidad de respuestas.
# # #     sys.stderr.write(f"📝 Observaciones: {observaciones}\n") # Se comenta el log de las observaciones.

# # #     # 🔍 Tramo 3: Obtener conexión y consultar jerarquía
# # #     conn = obtener_conexion() # Se comenta la obtención de la conexión.
# # #     cursor = conn.cursor() # Se comenta la creación del cursor.

# # #     sys.stderr.write("🔎 Consultando jerarquía...\n") # Se comenta el log de la consulta.
# # #     cursor.execute("""
# # #         SELECT CEDULA_DOCENTE, DOCENTES, LITE, CEDULA_LITE
# # #         FROM OPERACIONES.JERARQUIA_DOCENTE
# # #         WHERE CEDULA_DOCENTE = ?
# # #     """, cedula) # Se comenta la ejecución de la consulta SQL.

# # #     fila = cursor.fetchone() # Se comenta la obtención de la fila.
# # #     sys.stderr.write(f"📄 Resultado de la consulta jerárquica: {fila}\n") # Se comenta el log del resultado de la consulta.

# # #     if not fila: # Se comenta la validación de la fila.
# # #         raise Exception(f"No se encontró información jerárquica para la cédula {cedula}") # Se comenta la excepción.

# # #     CEDULA_DOCENTE, DOCENTES, LITE, CEDULA_LITE = fila # Se comenta el desempaquetado de la fila.

# # #     # 🔍 Tramo 4: Validar respuestas
# # #     respuestas_numeros = [int(r['respuesta']) for r in respuestas] # Se comenta la conversión y extracción de respuestas.
# # #     if len(respuestas_numeros) != 40: # Se comenta la validación de la cantidad de respuestas.
# # #         raise Exception(f"❌ Se esperaban 40 respuestas, se recibieron {len(respuestas_numeros)}") # Se comenta la excepción.

# # #     # 🔍 Tramo 5: Preparar inserción
# # #     fecha_actual = datetime.now().strftime('%Y-%m-%d') # Se comenta la obtención de la fecha actual.
# # #     valores = [DOCENTES, CEDULA_DOCENTE, LITE, CEDULA_LITE, fecha_actual] + respuestas_numeros + [observaciones] # Se comenta la preparación de los valores.
# # #     placeholders = ",".join(["?"] * len(valores)) # Se comenta la creación de los placeholders.

# # #     sys.stderr.write(f"🧾 Preparando inserción con {len(valores)} valores...\n") # Se comenta el log de la preparación.

# # #     # 🔍 Tramo 6: Ejecutar inserción
# # #     cursor.execute(f"""
# # #     INSERT INTO OPERACIONES.Evaluacion_Docente_A_Lites_PRUEBA (
# # #         [DOCENTES],
# # #         [CEDULA_DOCENTE],
# # #         [LITE],
# # #         [CEDULA_LITE],
# # #         [FECHA_EVALUACION],
# # #         [Orienta a los docentes en el uso de herramientas digitales para la enseñanza.],
# # #         [Emplea herramientas digitales para tomar decisiones basadas en datos del programa.],
# # #         [Lidera espacios de formación sobre el uso de tecnologías digitales.],
# # #         [Promueve entre los docentes el uso de plataformas digitales institucionales.],
# # #         [Integra criterios de accesibilidad digital en los procedimientos académicos del programa.],
# # #         [El líder identifica señales tempranas de conflicto en el equipo docente.],
# # #         [Aborda los conflictos de manera oportuna cuando afectan el ambiente académico.],
# # #         [Facilita espacios de diálogo respetuoso entre las partes en conflicto.],
# # #         [Realiza seguimiento a los acuerdos establecidos después de una situación de conflicto.],
# # #         [Fomenta prácticas colaborativas para prevenir conflictos recurrentes.],
# # #         [El líder expresa sus ideas de forma clara y comprensible.],
# # #         [Comunica sus decisiones con respeto hacia todos los actores institucionales.],
# # #         [Escucha con atención las opiniones y necesidades del equipo docente.],
# # #         [Adapta su forma de comunicarse según las características del interlocutor.],
# # #         [Mantiene una actitud receptiva durante las conversaciones con el equipo docente.],
# # #         [El líder define objetivos claros y metas medibles en los planes del programa.],
# # #         [Establece responsables claros para las tareas planificadas.],
# # #         [Asegura la articulación entre metas, tiempos y recursos en la planeación.],
# # #         [Utiliza herramientas de planificación para hacer seguimiento al avance del programa.],
# # #         [Evalúa periódicamente el cumplimiento de los planes establecidos.],
# # #         [El líder demuestra dominio profundo sobre los contenidos del área que orienta.],
# # #         [Se mantiene al tanto de las tendencias y cambios en su campo disciplinar.],
# # #         [Promueve el diálogo entre la teoría y la práctica en el equipo docente.],
# # #         [Apoya al equipo docente en asuntos conceptuales del área que lidera.],
# # #         [Fortalece el rigor académico del programa mediante su conocimiento disciplinar.],
# # #         [El líder coordina de manera integrada los procesos académicos y administrativos.],
# # #         [Articula adecuadamente las actividades académicas con los procesos administrativos.],
# # #         [Da seguimiento riguroso a los procesos del programa que lidera.],
# # #         [Administra de manera planificada los recursos del programa.],
# # #         [Responde con oportunidad y eficacia a las demandas administrativas del programa.],
# # #         [El líder identifica las necesidades formativas del equipo con base en evidencias.],
# # #         [Ofrece retroalimentación pedagógica contextualizada y constructiva.],
# # #         [Fomenta la reflexión pedagógica y el aprendizaje entre pares.],
# # #         [Brinda orientaciones pedagógicas pertinentes para fortalecer la práctica docente.],
# # #         [Acompaña a los docentes en la implementación de nuevas estrategias pedagógicas.],
# # #         [El líder comunica una visión clara y compartida del propósito institucional.],
# # #         [Toma decisiones oportunas y con criterios éticos.],
# # #         [Estimula el sentido de propósito compartido entre los docentes del programa.],
# # #         [Muestra coherencia entre su discurso y sus acciones como líder.],
# # #         [Se desempeña como referente por su capacidad de gestión y orientación.],
# # #         [OBSERVACIONES]
# # #     ) VALUES ({placeholders})
# # # """, valores) # Se comenta la ejecución de la inserción.

# # #     conn.commit() # Se comenta el commit.
# # #     conn.close() # Se comenta el cierre de la conexión.
# # #     sys.stderr.write("✅ Inserción realizada correctamente.\n") # Se comenta el log de éxito.

# # #     # 🔍 Tramo 7: Respuesta exitosa al backend
# # #     print(json.dumps({ # Se comenta la impresión de la respuesta JSON.
# # #     "acceso": True,
# # #     "mensaje": "✅ Evaluación registrada correctamente en la base de datos.",
# # #     "Nombre docente": DOCENTES,
# # #     "Cedula_docente": CEDULA_DOCENTE,
# # #     "Lite": LITE,
# # #     "Cedula lite": CEDULA_LITE
# # # }))


# # # except Exception as e: # Se comenta el manejo de excepciones.
# # #     sys.stderr.write(f"❌ Error en ejecución: {str(e)}\n") # Se comenta el log de error.
# # #     print(json.dumps({ # Se comenta la impresión del mensaje de error JSON.
# # #         "acceso": False,
# # #         "mensaje": f"❌ Error en script Python: {str(e)}"
# # #     }))