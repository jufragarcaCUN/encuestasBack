# auth-back/conexion/Consultas.py
# Este script está diseñado para ser invocado desde Node.js para autenticar un usuario
# consultando una base de datos de SQL Server. Procesa una cédula y una contraseña,
# y devuelve un resultado en formato JSON.

# Se importa la biblioteca 'json' para manejar datos en formato JSON.
# import json
# Se importa la biblioteca 'sys' para acceder a argumentos de la línea de comandos y controlar la salida del script.
# import sys
# Se importa la biblioteca 'os' para interactuar con el sistema operativo y gestionar rutas de archivos.
# import os

# # Agrega la carpeta actual al 'path' para permitir la importación del módulo 'Conexion'.
# # Esto es necesario para que Python encuentre el archivo 'Conexion.py'.
# # sys.path.append(os.path.dirname(__file__))

# # Se importa la función 'obtener_conexion' del módulo 'Conexion.py'
# # para establecer la conexión a la base de datos.
# # from Conexion import obtener_conexion

# # El código se envuelve en un bloque 'try-except' para manejar cualquier error que pueda ocurrir durante la ejecución.
# # try:
# #     # Se obtienen la cédula y la contraseña de los argumentos pasados al script desde Node.js.
# #     # La cédula es el primer argumento (índice 1).
# #     cedula = sys.argv[1]
# #     # La contraseña es el segundo argumento (índice 2).
# #     contrasena = sys.argv[2]

# #     # Se establece la conexión a la base de datos utilizando la función importada.
# #     conexion_sql = obtener_conexion()
# #     # Se crea un objeto 'cursor' para ejecutar comandos SQL.
# #     cursor = conexion_sql.cursor()

# #     # Se ejecuta una consulta SQL segura para evitar la inyección de SQL.
# #     # Los valores de 'cedula' y 'contrasena' se pasan como parámetros (?)
# #     # y se reemplazan de forma segura por la base de datos.
# #     cursor.execute("""
# #         SELECT CEDULA, CONTRASENA, ROL
# #         FROM OPERACIONES.contraseña_evaluacion_operacion
# #         WHERE CEDULA = ? AND CONTRASENA = ?
# #     """, (cedula, contrasena))

# #     # Se recupera la primera fila del resultado de la consulta.
# #     row = cursor.fetchone()

# #     # Se verifica si se encontró una fila. Si 'row' no es 'None', significa que las credenciales son correctas.
# #     if row:
# #         # Si las credenciales son válidas, se construye un diccionario con el resultado exitoso.
# #         resultado = {
# #             "acceso": True,
# #             "mensaje": "Inicio de sesión exitoso",
# #             "cedula": row[0],
# #             "contrasena": row[1],
# #             "rol": row[2]  # Se incluye el rol del usuario en el resultado.
# #         }
# #         # Se convierte el diccionario a una cadena JSON y se imprime en la salida estándar.
# #         print(json.dumps(resultado))
# #         # Se sale del script con un código de éxito (0).
# #         sys.exit(0)
# #     else:
# #         # Si no se encontró ninguna fila, significa que las credenciales son incorrectas.
# #         # Se crea un diccionario con un mensaje de error.
# #         print(json.dumps({
# #             "acceso": False,
# #             "mensaje": "Cédula o contrasena incorrectos"
# #         }))
# #         # Se sale del script con un código de error (1).
# #         sys.exit(1)

# # except Exception as e:
# #     # Si ocurre una excepción (un error no manejado), se captura y se imprime un mensaje de error.
# #     # Se crea un diccionario con el mensaje de error.
# #     print(json.dumps({
# #         "acceso": False,
# #         "mensaje": f"Error interno en Python: {str(e)}"
# #     }))
# #     # Se sale del script con un código de error (1).
# #     sys.exit(1)