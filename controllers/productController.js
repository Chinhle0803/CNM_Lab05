require("dotenv").config();
const { dynamoDB, s3 } = require("../config/dynamo");
const { PutCommand, GetCommand, UpdateCommand, DeleteCommand, ScanCommand } = require("@aws-sdk/lib-dynamodb");
const { PutObjectCommand } = require("@aws-sdk/client-s3");
const multer = require("multer");
const multerS3 = require("multer-s3");
const { v4: uuidv4 } = require("uuid");

const TABLE = process.env.TABLE;
const BUCKET = process.env.BUCKET;

exports.upload = multer({
    storage: multerS3({
        s3: s3,
        bucket: process.env.BUCKET,
        contentType: multerS3.AUTO_CONTENT_TYPE,
        key: function(req, file, cb) {
            const fileName = Date.now() + "-" + file.originalname;
            cb(null, fileName);
        }
    })
});

exports.listProducts = async(req, res) => {
    const data = await dynamoDB.send(new ScanCommand({ TableName: TABLE }));
    res.render("index", { products: data.Items || [] });
};

exports.showAddForm = (req, res) => {
    res.render("add");
};

exports.addProduct = async(req, res) => {

    const { name, price, quantity } = req.body;

    const imageUrl = req.file ? req.file.location : "";

    const params = {
        TableName: TABLE,
        Item: {
            id: uuidv4(),
            name,
            price,
            quantity,
            image: imageUrl
        }
    };

    await dynamoDB.send(new PutCommand(params));

    res.redirect("/");
};

exports.showEditForm = async(req, res) => {

    const data = await dynamoDB.send(new GetCommand({
        TableName: TABLE,
        Key: { id: req.params.id }
    }));

    res.render("edit", { product: data.Item || {} });
};

exports.updateProduct = async(req, res) => {

    const { name, price, quantity, oldImage } = req.body;

    let imageUrl = oldImage;

    if (req.file) {
        imageUrl = req.file.location;
    }

    const params = {
        TableName: TABLE,
        Key: { id: req.params.id },
        UpdateExpression: "set #n=:name, price=:price, quantity=:quantity, image=:image",
        ExpressionAttributeNames: {
            "#n": "name"
        },
        ExpressionAttributeValues: {
            ":name": name,
            ":price": price,
            ":quantity": quantity,
            ":image": imageUrl
        }
    };

    await dynamoDB.send(new UpdateCommand(params));

    res.redirect("/");
};

exports.deleteProduct = async(req, res) => {

    await dynamoDB.send(new DeleteCommand({
        TableName: TABLE,
        Key: { id: req.params.id }
    }));

    res.redirect("/");
};