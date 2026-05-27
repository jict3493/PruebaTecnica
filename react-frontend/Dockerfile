FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Exponemos el puerto 3000
EXPOSE 3000

# Vite usa el puerto 5173 por defecto, pero lo forzaremos al 3000 
# para cumplir estrictamente con el requerimiento de la prueba.
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3000"]