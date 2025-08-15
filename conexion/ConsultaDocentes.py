# import json
# import sys
# import os

# # sys.path.append(os.path.dirname(__file__))
# # from Conexion import obtener_conexion

# # cedula = sys.argv[1].strip()

# # ---------------- BLOQUE DE PRUEBA ---------------- #
# # docentes_prueba = {
# #     "1000468520": [
# #         {"cedula_docente": "1111111111", "nombre_docente": "Docente Prueba 1"},
# #         {"cedula_docente": "2222222222", "nombre_docente": "Docente Prueba 2"}
# #     ]
# # }

# # if cedula in docentes_prueba:
# #     print(json.dumps(docentes_prueba[cedula], ensure_ascii=False))
# #     sys.exit(0)
# # -------------------------------------------------- #

# # ---------------- LÓGICA REAL ---------------------- #
# # try:
# #     conexion_sql = obtener_conexion()
# #     cursor = conexion_sql.cursor()

# #     cursor.execute("""
# #         SELECT
# #             DOCENTES,
# #             CEDULA_DOCENTE
# #         FROM OPERACIONES.JERARQUIA_DOCENTE
# #         WHERE CEDULA_LITE = ?;
# #     """, (cedula,))

# #     filas = cursor.fetchall()

# #     docentes = [
# #         {"cedula_docente": str(fila[1]), "nombre_docente": fila[0]}
# #         for fila in filas
# #     ]

# #     print(json.dumps(docentes, ensure_ascii=False))

# # except Exception as e:
# #     print(json.dumps({"error": str(e)}))
# #     sys.exit(1)
# # -------------------------------------------------- #