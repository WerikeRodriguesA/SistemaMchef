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
        body: "Not Found"
    }
}

export const serverError = (body) => {
    return {
        sucess: false,
        statusCode: 500,
        body: body
    }
}

