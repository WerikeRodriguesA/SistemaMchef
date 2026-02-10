export const ok = (body) => {
    return {
        statusCode: 200,
        body: body
    }
}
export const notFound = () => {
    return {
        sucess: false,
        statusCode: 404,
        body: "Recurso não encontrado"
    }
}

export const serverError = (error) => {
    return {
        sucess: false,
        statusCode: 500,
        body: error
    }
}

