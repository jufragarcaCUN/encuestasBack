# import json
# import sys
# import os

# # sys.path.append(os.path.dirname(__file__))
# # from Conexion import obtener_conexion

# # cedula = sys.argv[1].strip()

# # # ---------------- BLOQUE DE PRUEBA (DESACTIVADO EN ESTA VERSIÓN) ---------------- #
# # # coordinadores_prueba = {
# # #     "1000468520": [
# # #         {"cedula_coordinador": "1111111111", "nombre_coordinador": "Coordinador Prueba 1"},
# # #         {"cedula_coordinador": "2222222222", "nombre_coordinador": "Coordinador Prueba 2"}
# # #     ]
# # # }
# # #
# # # if cedula in coordinadores_prueba:
# # #     print(json.dumps(coordinadores_prueba[cedula], ensure_ascii=False))
# # #     sys.exit(0)
# # # -------------------------------------------------- #

# # # ---------------- LÓGICA REAL ---------------------- #
# # try:
# #     conexion_sql = obtener_conexion()
# #     cursor = conexion_sql.cursor()

# #     cursor.execute("""
# #         SELECT DISTINCT CEDULA_COORDINADOR, COORDINADOR
# #         FROM OPERACIONES.JERARQUIA_DOCENTE
# #         WHERE CEDULA_COORDINADOR != ?
# #     """, (cedula,))

# #     filas = cursor.fetchall()

# #     coordinadores = [
# #         {"cedula_coordinador": str(fila[0]), "nombre_coordinador": fila[1]}
# #         for fila in filas
# #     ]

# #     print(json.dumps(coordinadores, ensure_ascii=False))

# # except Exception as e:
# #     print(json.dumps({"error": str(e)}))
# #     sys.exit(1)
# # -------------------------------------------------- #