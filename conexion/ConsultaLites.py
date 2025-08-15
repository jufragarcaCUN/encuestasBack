# import json
# import sys
# import os

# # sys.path.append(os.path.dirname(__file__))
# # from Conexion import obtener_conexion

# # cedula = sys.argv[1].strip()

# # # ---------------- BLOQUE DE PRUEBA ---------------- #
# # lites_prueba = {
# #     "1000468520": [
# #         {"cedula_lite": "1111111111", "nombre_lite": "Lite Prueba 1"},
# #         {"cedula_lite": "2222222222", "nombre_lite": "Lite Prueba 2"}
# #     ]
# # }

# # if cedula in lites_prueba:
# #     print(json.dumps(lites_prueba[cedula], ensure_ascii=False))
# #     sys.exit(0)
# # -------------------------------------------------- #

# # ---------------- LÓGICA REAL ---------------------- #
# # try:
# #     conexion_sql = obtener_conexion()
# #     cursor = conexion_sql.cursor()

# #     cursor.execute("""
# #         SELECT
# #             CEDULA_COORDINADOR,
# #             COORDINADOR,
# #             ESCUELA,
# #             CEDULA_LITE,
# #             LITE
# #         FROM OPERACIONES.JERARQUIA_DOCENTE
# #         WHERE CEDULA_COORDINADOR = ?
# #         GROUP BY
# #             CEDULA_COORDINADOR,
# #             COORDINADOR,
# #             ESCUELA,
# #             CEDULA_LITE,
# #             LITE
# #     """, (cedula,))

# #     filas = cursor.fetchall()

# #     lites = [
# #         {"cedula_lite": str(fila[3]), "nombre_lite": fila[4]}
# #         for fila in filas
# #     ]

# #     print(json.dumps(lites, ensure_ascii=False))

# # except Exception as e:
# #     print(json.dumps({"error": str(e)}))
# #     sys.exit(1)
# # -------------------------------------------------- #