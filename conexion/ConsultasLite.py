# import json
# import sys
# import os

# # sys.path.append(os.path.dirname(__file__))

# # from Conexion import obtener_conexion

# # if len(sys.argv) < 3:
# #     print(json.dumps({
# #         "acceso": False,
# #         "mensaje": "Faltan argumentos: usa cedula y contrasena"
# #     }))
# #     sys.exit(1)

# # cedula = sys.argv[1]
# # contrasena = sys.argv[2]

# # try:
# #     conexion_sql = obtener_conexion()
# #     cursor = conexion_sql.cursor()

# #     cursor.execute("""
# #         SELECT CEDULA, CONTRASENA, ROL
# #         FROM OPERACIONES.contraseña_evaluacion_operacion
# #         WHERE CEDULA = ? AND CONTRASENA = ?
# #     """, (cedula, contrasena))

# #     row = cursor.fetchone()

# #     if row:
# #         resultado = {
# #             "acceso": True,
# #             "mensaje": "Inicio de sesión exitoso",
# #             "cedula": row[0],
# #             "rol": (row[2] or "").upper()
# #         }
# #         print(json.dumps(resultado))
# #         sys.exit(0)
# #     else:
# #         print(json.dumps({
# #             "acceso": False,
# #             "mensaje": "Cédula o contraseña incorrectos"
# #         }))
# #         sys.exit(1)

# # except Exception as e:
# #     print(json.dumps({
# #         "acceso": False,
# #         "mensaje": f"Error interno en Python: {str(e)}"
# #     }))
# #     sys.exit(1)