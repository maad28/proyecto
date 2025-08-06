const { Model } = require('sequelize');
const bcrypt = require('bcrypt');

module.exports = (sequelize, DataTypes) => {
  class Usuario extends Model {
    static associate(models) {
      // Definir asociaciones
      this.hasMany(models.Mascota, {
        foreignKey: 'usuarioId',
        as: 'mascotas'
      });
      this.hasMany(models.AdoptanteForm, {
        foreignKey: 'usuarioId',
        as: 'formularios'
      });
    }
  }

Usuario.init({
  nombre: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notNull: {
        msg: 'El nombre es requerido'
      },
      notEmpty: {
        msg: 'El nombre no puede estar vacío'
      },
      len: {
        args: [2, 50],
        msg: 'El nombre debe tener entre 2 y 50 caracteres'
      },
      is: {
        args: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
        msg: 'El nombre solo puede contener letras y espacios'
      }
    }
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: {
      msg: 'Este email ya está registrado'
    },
    validate: {
      notNull: {
        msg: 'El email es requerido'
      },
      notEmpty: {
        msg: 'El email no puede estar vacío'
      },
      isEmail: {
        msg: 'Debe ser un email válido (ejemplo: usuario@dominio.com)'
      }
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notNull: {
        msg: 'La contraseña es requerida'
      },
      notEmpty: {
        msg: 'La contraseña no puede estar vacía'
      },
      len: {
        args: [6, 100],
        msg: 'La contraseña debe tener entre 6 y 100 caracteres'
      },
      isStrongPassword: {
        args: {
          minLength: 6,
          minLowercase: 1,
          minUppercase: 1,
          minNumbers: 1,
          minSymbols: 0
        },
        msg: 'La contraseña debe contener al menos 1 mayúscula, 1 minúscula y 1 número'
      }
    }
  },
  role: {
    type: DataTypes.ENUM('admin', 'fundación', 'adoptante'),
    allowNull: false,
    defaultValue: 'adoptante',
    validate: {
      notNull: {
        msg: 'El rol es requerido'
      },
      isIn: {
        args: [['admin', 'fundación', 'adoptante']],
        msg: 'Rol no válido'
      }
    }
  },
  cedula: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: {
      msg: 'Esta cédula ya está registrada'
    },
    validate: {
      is: {
        args: /^[0-9]{10,15}$/,
        msg: 'La cédula debe contener solo números (10-15 dígitos)'
      }
    }
  },
  telefono: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      is: {
        args: /^[0-9]{10,15}$/,
        msg: 'El teléfono debe contener solo números (10-15 dígitos)'
      }
    }
  },
  direccion: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      len: {
        args: [1, 100],
        msg: 'La dirección debe tener entre 5 y 100 caracteres'
      }
    }
  },
  alergias: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      len: {
        args: [0, 255],
        msg: 'Las alergias no pueden exceder los 255 caracteres'
      }
    }
  },
  foto: {
    type: DataTypes.STRING,
    allowNull: true,
    
  }
}, {
    sequelize,
    modelName: 'Usuario',
    tableName: 'usuarios',
    timestamps: true,
    paranoid: false,
    defaultScope: {
      attributes: {
        exclude: ['password'] // Excluir password por defecto
      }
    },
    scopes: {
      withPassword: {
        attributes: {} // Incluir password cuando se necesite
      }
    },
    hooks: {
    beforeCreate: async (usuario) => {
      if (usuario.password) {
        // Remove the manual salt generation - let bcrypt handle it
        usuario.password = await bcrypt.hash(usuario.password, 10);
      }
    },
    beforeUpdate: async (usuario) => {
      if (usuario.changed('password')) {
        // Same here - just use the hash with salt rounds
        usuario.password = await bcrypt.hash(usuario.password, 10);
      }
    }
  }
  });

  // Método de instancia para comparar passwords
  Usuario.prototype.validarPassword = async function(password) {
    return await bcrypt.compare(password, this.password);
  };

  return Usuario;
};